const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Smartphones', 'Laptops', 'Cameras & Lenses', 'Audio & Gaming'],
      required: true,
    },
    brand: { type: String, default: '' },
    modelName: { type: String, default: '' },
    serialNumberHash: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    images: [{ url: String, angle: String }],
    verificationPassport: {
      isVerified: { type: Boolean, default: false },
      aiGrade: { type: String, enum: ['Mint', 'Grade A', 'Grade B', 'Fair'], required: true },
      confidenceScore: { type: Number, default: 0 },
      detectedFlaws: [String],
      inspectorSummary: { type: String, default: '' },
      deviceMetrics: {
        batteryHealth: { type: String, default: 'N/A' },
        warrantyStatus: { type: String, default: 'Out of Warranty' },
      },
      verifiedAt: { type: Date, default: Date.now },
    },
    status: { type: String, enum: ['DRAFT', 'ACTIVE', 'RESERVED', 'SOLD'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);