const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const Listing = require('../models/Listing');
const { gradeDeviceCondition } = require('../services/aiGraderService');
const { uploadToCloudinary } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only JPG, PNG, and WEBP images are accepted.'), false);
    }
  },
});

const aiVerifyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Hourly AI inspection limit reached. Please try again later.' },
});

// POST /api/listings/verify-and-create
router.post(
  '/verify-and-create',
  protect,
  aiVerifyLimiter,
  (req, res, next) => {
    upload.array('photos', 5)(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const { title, category, brand, modelName, serialNumber, price, batteryHealth, warrantyStatus } =
        req.body;

      if (!title || !category || !serialNumber || price === undefined || price === '') {
        return res
          .status(400)
          .json({ message: 'Title, category, serial number, and price are required.' });
      }

      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res
          .status(400)
          .json({ message: 'Asking price must be a positive amount greater than ₹0.' });
      }

      if (!req.files || req.files.length < 2) {
        return res
          .status(400)
          .json({ message: 'Upload at least 2 clear angles for AI verification.' });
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
        return res
          .status(409)
          .json({ message: 'A device with this Serial/IMEI is already active on VeriGear.' });
      }

      const aiReport = await gradeDeviceCondition(req.files, {
        title: title.trim(),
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
        title: title.trim(),
        category,
        brand: brand?.trim() || '',
        modelName: aiReport.detectedModel || modelName,
        serialNumberHash,
        price: Math.round((numericPrice + Number.EPSILON) * 100) / 100,
        images: formattedImages,
        verificationPassport: {
          isVerified: true,
          aiGrade: aiReport.aiGrade,
          confidenceScore: aiReport.confidenceScore,
          detectedFlaws: aiReport.detectedFlaws,
          inspectorSummary: aiReport.inspectorSummary,
          deviceMetrics: {
            batteryHealth: batteryHealth?.trim() || 'N/A',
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
  }
);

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