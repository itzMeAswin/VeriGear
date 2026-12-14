const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, default: '' },
    googleId: { type: String, default: '' },
    avatar: { type: String, default: '' },
    demoWalletBalance: { type: Number, default: 0, min: 0 },
    sellerProfile: {
      isVerifiedSeller: { type: Boolean, default: false },
      upiId: { type: String, default: '' },
      totalSales: { type: Number, default: 0 },
      rating: { type: Number, default: 5.0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);