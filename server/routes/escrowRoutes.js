const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Listing = require('../models/Listing');
const EscrowOrder = require('../models/EscrowOrder');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

// POST /api/escrow/lock (Atomic Transaction)
router.post('/lock', protect, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { listingId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Invalid listing ID.' });
    }

    // Atomically claim the ACTIVE listing inside the transaction
    const listing = await Listing.findOneAndUpdate(
      { _id: listingId, status: 'ACTIVE', seller: { $ne: req.user.id } },
      { $set: { status: 'RESERVED' } },
      { new: true, session }
    );

    if (!listing) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: 'Listing is unavailable or belongs to your own account.' });
    }

    const amount = round2(listing.price);
    const platformFee = round2(amount * 0.04);
    const sellerPayout = round2(amount - platformFee);

    // Atomically deduct balance only if buyer has sufficient funds
    const buyer = await User.findOneAndUpdate(
      { _id: req.user.id, demoWalletBalance: { $gte: amount } },
      { $inc: { demoWalletBalance: -amount } },
      { new: true, session }
    );

    if (!buyer) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Insufficient Escrow Vault balance.' });
    }

    // Normalize decimal precision on buyer balance
    buyer.demoWalletBalance = round2(buyer.demoWalletBalance);
    await buyer.save({ session });

    const [order] = await EscrowOrder.create(
      [
        {
          listing: listing._id,
          buyer: req.user.id,
          seller: listing.seller,
          amount,
          platformFee,
          sellerPayout,
          razorpayPaymentId: `escrow_txn_${Date.now()}`,
          escrowStatus: 'HELD_IN_ESCROW',
          timeline: [
            {
              status: 'HELD_IN_ESCROW',
              note: `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} locked safely in VeriGear Escrow.`,
            },
          ],
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(order);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/ship
router.patch('/:orderId/ship', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    const { trackingId, courierName } = req.body;
    const sanitizedTracking = String(trackingId || '').trim().slice(0, 60);
    const sanitizedCourier = String(courierName || 'BlueDart').trim().slice(0, 40);

    const order = await EscrowOrder.findOneAndUpdate(
      {
        _id: req.params.orderId,
        seller: req.user.id,
        escrowStatus: 'HELD_IN_ESCROW',
      },
      {
        $set: {
          trackingId: `${sanitizedCourier}: ${sanitizedTracking}`,
          escrowStatus: 'SHIPPED',
        },
        $push: {
          timeline: {
            status: 'SHIPPED',
            note: `Shipped via ${sanitizedCourier}: ${sanitizedTracking}`,
          },
        },
      },
      { new: true }
    );

    if (!order) {
      return res
        .status(400)
        .json({ message: 'Order not found, unauthorized, or already shipped.' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/release (Atomic Transaction)
router.patch('/:orderId/release', protect, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    // Atomically transition SHIPPED -> RELEASED so funds cannot be released twice
    const order = await EscrowOrder.findOneAndUpdate(
      {
        _id: req.params.orderId,
        buyer: req.user.id,
        escrowStatus: 'SHIPPED',
      },
      {
        $set: { escrowStatus: 'RELEASED' },
      },
      { new: true, session }
    );

    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: 'Order must be in SHIPPED state and belong to you.' });
    }

    order.timeline.push({
      status: 'RELEASED',
      note: `Buyer verified condition. ₹${order.sellerPayout.toLocaleString('en-IN', { minimumFractionDigits: 2 })} released to seller.`,
    });
    await order.save({ session });

    const seller = await User.findById(order.seller).session(session);
    if (seller) {
      seller.demoWalletBalance = round2(seller.demoWalletBalance + order.sellerPayout);
      seller.sellerProfile.totalSales += 1;
      await seller.save({ session });
    }

    await Listing.findByIdAndUpdate(order.listing, { status: 'SOLD' }, { session });

    await session.commitTransaction();
    session.endSession();

    res.json(order);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/dispute
router.patch('/:orderId/dispute', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    const reason = String(req.body.reason || '').trim().slice(0, 300);
    if (!reason) {
      return res.status(400).json({ message: 'Dispute reason is required.' });
    }

    const order = await EscrowOrder.findOneAndUpdate(
      {
        _id: req.params.orderId,
        buyer: req.user.id,
        escrowStatus: 'SHIPPED',
      },
      {
        $set: { escrowStatus: 'DISPUTED' },
        $push: {
          timeline: { status: 'DISPUTED', note: `Escrow frozen: ${reason}` },
        },
      },
      { new: true }
    );

    if (!order) {
      return res
        .status(400)
        .json({ message: 'Only shipped orders belonging to you can be disputed.' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/escrow/my-orders
router.get('/my-orders', protect, async (req, res) => {
  try {
    const buying = await EscrowOrder.find({ buyer: req.user.id })
      .populate('listing', 'title images verificationPassport price')
      .populate('seller', 'name email sellerProfile')
      .sort({ createdAt: -1 });

    const selling = await EscrowOrder.find({ seller: req.user.id })
      .populate('listing', 'title images verificationPassport price')
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ buying, selling });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;