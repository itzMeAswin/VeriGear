const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const Listing = require('../models/Listing');
const { gradeDeviceCondition } = require('../services/aiGraderService');
const { uploadToCloudinary } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// POST /api/listings/verify-and-create
router.post('/verify-and-create', protect, upload.array('photos', 5), async (req, res) => {
  try {
    const { title, category, brand, modelName, serialNumber, price, batteryHealth, warrantyStatus } = req.body;

    if (!title || !category || !serialNumber || !price) {
      return res.status(400).json({ message: 'Title, category, serial number, and price are required.' });
    }

    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ message: 'Upload at least 2 clear angles for AI verification.' });
    }

    const serialNumberHash = crypto
      .createHash('sha256')
      .update(serialNumber.trim().toUpperCase())
      .digest('hex');

    const existing = await Listing.findOne({
      serialNumberHash,
      status: { $in: ['ACTIVE', 'RESERVED'] },
    });
    if (existing) {
      return res.status(409).json({ message: 'A device with this Serial/IMEI is already active on VeriGear.' });
    }

    const aiReport = await gradeDeviceCondition(req.files, {
      title,
      category,
      declaredSerial: serialNumber,
    });

    if (!aiReport.isAuthenticPhotoSet) {
      return res.status(422).json({
        message: 'AI Verification Failed: Uploaded photos do not match the declared device.',
        aiReport,
      });
    }

    const imageUrls = await Promise.all(req.files.map((file) => uploadToCloudinary(file.buffer)));
    const formattedImages = imageUrls.map((url, idx) => ({ url, angle: `angle_${idx + 1}` }));

    const listing = await Listing.create({
      seller: req.user.id,
      title,
      category,
      brand,
      modelName: aiReport.detectedModel || modelName,
      serialNumberHash,
      price: Number(price),
      images: formattedImages,
      verificationPassport: {
        isVerified: true,
        aiGrade: aiReport.aiGrade,
        confidenceScore: aiReport.confidenceScore,
        detectedFlaws: aiReport.detectedFlaws,
        inspectorSummary: aiReport.inspectorSummary,
        deviceMetrics: {
          batteryHealth: batteryHealth || 'N/A',
          warrantyStatus: warrantyStatus || 'Out of Warranty',
        },
        verifiedAt: new Date(),
      },
      status: 'ACTIVE',
    });

    res.status(201).json({ listing, aiReport });
  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ message: 'Server error during AI verification', error: error.message });
  }
});

// GET /api/listings
router.get('/', async (req, res) => {
  try {
    const { category, grade } = req.query;
    const filter = { status: 'ACTIVE' };
    if (category && category !== 'All') filter.category = category;
    if (grade && grade !== 'All') filter['verificationPassport.aiGrade'] = grade;

    const listings = await Listing.find(filter)
      .populate('seller', 'name sellerProfile')
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;