const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');
const EscrowOrder = require('../models/EscrowOrder');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// POST /api/escrow/lock
router.post('/lock', protect, async (req, res) => {
  try {
    const { listingId } = req.body;
    const listing = await Listing.findById(listingId);

    if (!listing || listing.status !== 'ACTIVE') {
      return res.status(400).json({ message: 'Listing is no longer available' });
    }
    if (listing.seller.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot buy your own listing' });
    }

    const buyer = await User.findById(req.user.id);
    if (!buyer || buyer.demoWalletBalance < listing.price) {
      return res.status(400).json({ message: 'Insufficient demo wallet balance' });
    }

    const platformFee = Math.round(listing.price * 0.04);
    const sellerPayout = listing.price - platformFee;

    buyer.demoWalletBalance -= listing.price;
    await buyer.save();

    listing.status = 'RESERVED';
    await listing.save();

    const order = await EscrowOrder.create({
      listing: listing._id,
      buyer: req.user.id,
      seller: listing.seller,
      amount: listing.price,
      platformFee,
      sellerPayout,
      razorpayPaymentId: `escrow_txn_${Date.now()}`,
      escrowStatus: 'HELD_IN_ESCROW',
      timeline: [
        {
          status: 'HELD_IN_ESCROW',
          note: `₹${listing.price.toLocaleString()} locked safely in VeriGear Escrow.`,
        },
      ],
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/ship
router.patch('/:orderId/ship', protect, async (req, res) => {
  try {
    const { trackingId, courierName } = req.body;
    const order = await EscrowOrder.findById(req.params.orderId);

    if (!order || order.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the seller can update shipping' });
    }
    if (order.escrowStatus !== 'HELD_IN_ESCROW') {
      return res.status(400).json({ message: 'Order must be HELD_IN_ESCROW to ship' });
    }

    order.trackingId = `${courierName || 'BlueDart'}: ${trackingId}`;
    order.escrowStatus = 'SHIPPED';
    order.timeline.push({ status: 'SHIPPED', note: `Shipped via ${order.trackingId}` });
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/release
router.patch('/:orderId/release', protect, async (req, res) => {
  try {
    const order = await EscrowOrder.findById(req.params.orderId);

    if (!order || order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the buyer can release escrow funds' });
    }
    if (order.escrowStatus !== 'SHIPPED') {
      return res.status(400).json({ message: 'Order must be shipped before releasing funds' });
    }

    await User.findByIdAndUpdate(order.seller, {
      $inc: { demoWalletBalance: order.sellerPayout, 'sellerProfile.totalSales': 1 },
    });
    await Listing.findByIdAndUpdate(order.listing, { status: 'SOLD' });

    order.escrowStatus = 'RELEASED';
    order.timeline.push({
      status: 'RELEASED',
      note: `Buyer verified condition. ₹${order.sellerPayout.toLocaleString()} released to seller.`,
    });
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/escrow/:orderId/dispute
router.patch('/:orderId/dispute', protect, async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await EscrowOrder.findById(req.params.orderId);

    if (!order || order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the buyer can raise a dispute' });
    }

    order.escrowStatus = 'DISPUTED';
    order.timeline.push({ status: 'DISPUTED', note: `Escrow frozen: ${reason}` });
    await order.save();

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