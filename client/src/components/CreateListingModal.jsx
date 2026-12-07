import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, Sparkles, ShieldCheck, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CreateListingModal({ onClose, onCreated }) {
  const { user, setUser } = useAuth();
  const [upiInput, setUpiInput] = useState('');
  const [verifyingSeller, setVerifyingSeller] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Smartphones',
    brand: '',
    serialNumber: '',
    price: '',
    batteryHealth: '94%',
    warrantyStatus: 'Out of Warranty',
  });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSellerOnboard = async (e) => {
    e.preventDefault();
    setVerifyingSeller(true);
    setError('');
    try {
      const { data } = await api.patch('/auth/verify-seller', { upiId: upiInput });
      setUser(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify UPI ID');
    } finally {
      setVerifyingSeller(false);
    }
  };

  const handleListingSubmit = async (e) => {
    e.preventDefault();
    if (files.length < 2) {
      setError('Please upload at least 2 clear angles (front, back, ports, or serial screen).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      Array.from(files).forEach((file) => formData.append('photos', file));

      await api.post('/listings/verify-and-create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'AI Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-500/25 p-5 sm:p-6 shadow-2xl gold-glow my-auto max-h-[92vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-base">
                  AI Verified Gadget Listing
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gemini Vision grades condition & mints a Passport
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {!user?.sellerProfile?.isVerifiedSeller ? (
            <form onSubmit={handleSellerOnboard} className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                <p className="font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> One-Time Seller Payout Setup
                </p>
                Link your UPI ID so VeriGear can release escrow payouts automatically once your buyer confirms delivery.
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Your Payout UPI ID
                </label>
                <input
                  type="text"
                  required
                  value={upiInput}
                  onChange={(e) => setUpiInput(e.target.value)}
                  placeholder="aswin@okicici"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="submit"
                disabled={verifyingSeller}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm gold-glow cursor-pointer"
              >
                {verifyingSeller ? 'Activating Seller Profile...' : 'Activate Seller Profile'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleListingSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Device Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="iPhone 15 Pro 256GB"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option>Smartphones</option>
                    <option>Laptops</option>
                    <option>Cameras & Lenses</option>
                    <option>Audio & Gaming</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Serial / IMEI (Hashed)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="356938035643809"
                    value={form.serialNumber}
                    onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Asking Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="68499.50"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Battery / Shutter Metric
                  </label>
                  <input
                    type="text"
                    placeholder="92% Battery Health"
                    value={form.batteryHealth}
                    onChange={(e) => setForm({ ...form, batteryHealth: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    placeholder="Apple / Sony"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Upload 2–5 Inspection Photos (Front, Back, Ports, Serial)
                </label>
                <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-amber-300/90 dark:border-amber-500/30 hover:border-amber-500 bg-amber-50/40 dark:bg-slate-950 cursor-pointer transition">
                  <UploadCloud className="w-7 h-7 text-amber-600 dark:text-amber-400 mb-1.5" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-center">
                    {files.length > 0 ? `${files.length} high-res photos selected` : 'Tap to select gadget photos'}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">JPG, PNG or WEBP up to 5MB each</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setFiles(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 gold-glow transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gemini Vision Inspecting Hardware...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Grading & Publish Passport</span>
                  </>
                )}
              </motion.button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}