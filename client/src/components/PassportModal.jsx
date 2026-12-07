import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Fingerprint,
  BatteryCharging,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

export default function PassportModal({ listing, onClose, onPurchaseSuccess, onRequireAuth }) {
  const { user, refreshUser } = useAuth();
  const [selectedImg, setSelectedImg] = useState(0);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');

  if (!listing) return null;
  const passport = listing.verificationPassport;

  const handleEscrowBuy = async () => {
    if (!user) {
      onClose();
      onRequireAuth();
      return;
    }
    setBuying(true);
    setError('');
    try {
      await api.post('/escrow/lock', { listingId: listing._id });
      await refreshUser();
      onPurchaseSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to lock escrow funds');
    } finally {
      setBuying(false);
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
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          className="w-full max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-500/25 overflow-hidden shadow-2xl gold-glow my-auto max-h-[92vh] flex flex-col"
        >
          {/* Sticky Modal Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-amber-100 dark:border-slate-800 bg-amber-50/50 dark:bg-slate-950 shrink-0">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                Digital Authenticity Passport
              </span>
              <span className="hidden xs:inline-block text-xs font-mono px-2 py-0.5 rounded-md bg-amber-100/70 dark:bg-slate-800 text-amber-900 dark:text-amber-300">
                #{listing._id.slice(-8).toUpperCase()}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 p-4 sm:p-6 overflow-y-auto">
            {/* Gallery Column */}
            <div>
              <div className="aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 mb-3 relative">
                <motion.img
                  key={selectedImg}
                  initial={{ opacity: 0.6, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  src={listing.images[selectedImg]?.url}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[11px] font-semibold text-slate-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-500/20">
                  Angle {selectedImg + 1} / {listing.images.length}
                </span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {listing.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(idx)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                      selectedImg === idx
                        ? 'border-amber-500 scale-105 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* AI Inspection & Escrow Checkout Column */}
            <div className="flex flex-col justify-between space-y-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    {listing.category}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100/80 text-amber-900 border border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                    AI Grade: {passport.aiGrade} • {passport.confidenceScore}% Match
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
                  {listing.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  AI Verified Model:{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {listing.modelName}
                  </span>
                </p>

                <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-amber-50/80 to-slate-50 dark:from-slate-950 dark:to-amber-950/20 border border-amber-200/80 dark:border-amber-500/20 mb-4">
                  <p className="text-xs font-bold text-slate-800 dark:text-amber-200 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    Gemini Vision Inspection Report
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {passport.inspectorSummary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      <BatteryCharging className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Health / Metric</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {passport.deviceMetrics?.batteryHealth}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Serial / IMEI Hash</span>
                    </div>
                    <p className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 truncate">
                      {listing.serialNumberHash.slice(0, 14)}...
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-300 mb-2">
                    AI Cosmetic Condition Checklist
                  </p>
                  <div className="space-y-1.5">
                    {passport.detectedFlaws?.map((flaw, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        {flaw.toLowerCase().includes('no visible') ? (
                          <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        )}
                        <span>{flaw}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Escrow Checkout Footer */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mb-2">{error}</p>}

                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Escrow Protected Total
                    </p>
                    <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                      ₹{formatINR(listing.price, false)}
                    </p>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-900 dark:text-amber-200 border border-amber-200/60 dark:border-slate-700 truncate max-w-[150px]">
                    Seller: {listing.seller?.name}
                  </span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleEscrowBuy}
                  disabled={buying || user?.id === listing.seller?._id}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 gold-glow transition cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-4 h-4 stroke-[2.3]" />
                  <span>
                    {user?.id === listing.seller?._id
                      ? 'Your Own Verified Listing'
                      : buying
                      ? 'Locking Funds in Vault...'
                      : 'Buy Safely with Gold Escrow'}
                  </span>
                </motion.button>
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-2">
                  100% Buyer Protection • Funds release only after you verify delivery.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}