const mongoose = require('mongoose');

const escrowOrderSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    platformFee: { type: Number, required: true },
    sellerPayout: { type: Number, required: true },
    razorpayPaymentId: { type: String, default: '' },
    escrowStatus: {
      type: String,
      enum: ['HELD_IN_ESCROW', 'SHIPPED', 'RELEASED', 'DISPUTED'],
      default: 'HELD_IN_ESCROW',
    },
    trackingId: { type: String, default: '' },
    timeline: [
      {
        status: String,
        note: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('EscrowOrder', escrowOrderSchema);