const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  demoWalletBalance: Math.max(0, Number(Number(user.demoWalletBalance || 0).toFixed(2))),
  sellerProfile: user.sellerProfile,
  createdAt: user.createdAt,
});

// POST /api/auth/register (Explicit Sign Up)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({
        code: 'ALREADY_EXISTS',
        message: 'An account with this email already exists. Please Sign In instead.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      demoWalletBalance: 0,
    });

    res.status(201).json({ token: generateToken(user), user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login (Explicit Sign In)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        code: 'USER_NOT_FOUND',
        message: 'No account found with this email. Please Sign Up first.',
      });
    }

    if (!user.password) {
      return res.status(400).json({
        message: 'This account was registered with Google. Please Sign In using Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    res.json({ token: generateToken(user), user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/google (Strict Mode: 'signup' vs 'signin')
router.post('/google', async (req, res) => {
  try {
    const { credential, mode } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Google credential token is required.' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    let user = await User.findOne({ email: normalizedEmail });

    if (mode === 'signin') {
      if (!user) {
        return res.status(404).json({
          code: 'USER_NOT_FOUND',
          message: 'No VeriGear account found for this Google email. Please Sign Up first.',
        });
      }
      if (!user.googleId) user.googleId = googleId;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
      return res.json({ token: generateToken(user), user: formatUser(user) });
    }

    // Default or explicit 'signup' mode
    if (user) {
      return res.status(409).json({
        code: 'ALREADY_EXISTS',
        message: 'This Google account is already registered. Please Sign In instead.',
      });
    }

    user = await User.create({
      name: name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      googleId,
      avatar: picture || '',
      demoWalletBalance: 0,
    });

    res.status(201).json({ token: generateToken(user), user: formatUser(user) });
  } catch (err) {
    res.status(401).json({ message: 'Google verification failed.', error: err.message });
  }
});

// PATCH /api/auth/verify-seller
router.patch('/verify-seller', protect, async (req, res) => {
  try {
    const { upiId } = req.body;
    if (!upiId || !upiId.includes('@')) {
      return res.status(400).json({ message: 'Enter a valid UPI ID (e.g., rohit.kumar@okicici)' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 'sellerProfile.isVerifiedSeller': true, 'sellerProfile.upiId': upiId.trim() },
      { new: true }
    );
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;