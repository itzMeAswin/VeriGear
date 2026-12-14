import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, Sparkles, ShieldCheck, Loader2, Plus } from 'lucide-react';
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
    batteryHealth: '',
    warrantyStatus: 'Out of Warranty',
  });
  const [selectedImages, setSelectedImages] = useState([]); // [{ file, previewUrl }]
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      selectedImages.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [selectedImages]);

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

  const handleAddFiles = (e) => {
    const incoming = Array.from(e.target.files || []);
    if (!incoming.length) return;

    const remainingSlots = 5 - selectedImages.length;
    if (remainingSlots <= 0) {
      setError('Maximum 5 inspection photos allowed.');
      return;
    }

    const mapped = incoming.slice(0, remainingSlots).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [...prev, ...mapped]);
    setError('');
    e.target.value = '';
  };

  const handleRemoveImage = (indexToRemove) => {
    setSelectedImages((prev) => {
      const target = prev[indexToRemove];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== indexToRemove);
    });
  };

  const handlePriceChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      setForm({ ...form, price: '' });
      return;
    }
    const parsed = Number(raw);
    if (parsed < 0) return;
    setForm({ ...form, price: raw });
  };

  const handleListingSubmit = async (e) => {
    e.preventDefault();
    if (selectedImages.length < 2) {
      setError('Please upload at least 2 clear angles (front, back, ports, or serial screen).');
      return;
    }

    const numericPrice = Number(form.price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid positive asking price greater than ₹0.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      selectedImages.forEach((item) => formData.append('photos', item.file));

      await api.post('/listings/verify-and-create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onCreated();
      onClose();
    } catch (err) {
      const serverMsg = err.response?.data?.message || 'AI Verification failed';
      const detail = err.response?.data?.error ? ` (${err.response.data.error})` : '';
      setError(`${serverMsg}${detail}`);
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
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-lg rounded-3xl glass-gold-modal p-5 sm:p-6 my-auto max-h-[92vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-200/80 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-base">
                  AI Verified Gadget Listing
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Gemini Vision grades condition & mints a Passport
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-amber-200/40 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50/95 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {!user?.sellerProfile?.isVerifiedSeller ? (
            <form onSubmit={handleSellerOnboard} className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/75 dark:bg-black/30 border border-amber-300/70 dark:border-amber-500/25 text-xs text-slate-800 dark:text-amber-100 leading-relaxed">
                <p className="font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> One-Time Seller Payout Setup
                </p>
                Link your UPI ID so VeriGear can release escrow payouts automatically once your buyer confirms delivery.
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Your Payout UPI ID
                </label>
                <input
                  type="text"
                  required
                  value={upiInput}
                  onChange={(e) => setUpiInput(e.target.value)}
                  placeholder="e.g., rohit.kumar@okicici"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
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
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Device Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Apple iPhone 15 Pro 256GB"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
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
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Serial / IMEI Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 356938035643809"
                    value={form.serialNumber}
                    onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Asking Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    onKeyDown={(e) => {
                      if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                    }}
                    placeholder="e.g., 74999.00"
                    value={form.price}
                    onChange={handlePriceChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Battery / Shutter Health
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 94% Battery Health"
                    value={form.batteryHealth}
                    onChange={(e) => setForm({ ...form, batteryHealth: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Apple, Sony, Dell"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-amber-300/70 dark:border-amber-500/25 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Editable Image Upload & Preview Grid */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Inspection Photos ({selectedImages.length}/5 • Min 2 required)
                  </label>
                  {selectedImages.length > 0 && selectedImages.length < 5 && (
                    <label className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer">
                      <Plus className="w-3.5 h-3.5" />
                      Add More
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleAddFiles}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {selectedImages.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 p-3 rounded-2xl bg-white/70 dark:bg-slate-950/70 border border-amber-300/70 dark:border-amber-500/25">
                    {selectedImages.map((item, idx) => (
                      <div
                        key={item.previewUrl}
                        className="relative aspect-square rounded-xl overflow-hidden border border-amber-300/80 dark:border-amber-500/30 group"
                      >
                        <img
                          src={item.previewUrl}
                          alt={`Angle ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label={`Remove photo ${idx + 1}`}
                          title="Remove photo"
                          className="absolute top-1 right-1 p-1 rounded-full bg-slate-950/80 hover:bg-rose-600 text-white shadow-md transition cursor-pointer"
                        >
                          <X className="w-3 h-3 stroke-[2.6]" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed border-amber-400/80 dark:border-amber-500/35 hover:border-amber-500 bg-white/60 dark:bg-slate-950/60 cursor-pointer transition">
                    <UploadCloud className="w-7 h-7 text-amber-600 dark:text-amber-400 mb-1.5" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 text-center">
                      Select 2–5 gadget photos (Front, Back, Ports, Serial)
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      JPG, PNG, or WEBP up to 5MB each
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleAddFiles}
                      className="hidden"
                    />
                  </label>
                )}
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