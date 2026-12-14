import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  Mail,
  ShieldCheck,
  Wallet,
  LayoutDashboard,
  LogOut,
  BadgeCheck,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({
  onClose,
  onOpenWallet,
  onOpenOrders,
  onRequestSignOut,
}) {
  const { user } = useAuth();
  if (!user) return null;

  const initials = (user.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-md rounded-3xl glass-gold-modal overflow-hidden my-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-amber-300/40 dark:border-amber-500/20">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Account Profile
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Profile"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-amber-200/40 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Profile Identity Card */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-4">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-md shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 text-slate-950 font-extrabold text-xl flex items-center justify-center shadow-md shrink-0">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white truncate">
                    {user.name}
                  </h3>
                  {user.sellerProfile?.isVerifiedSeller && (
                    <BadgeCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 truncate mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                  <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  Member since {memberSince}
                </p>
              </div>
            </div>

            {/* Account & Seller Details */}
            <div className="p-4 rounded-2xl bg-white/70 dark:bg-black/30 border border-amber-300/50 dark:border-amber-500/20 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Seller Verification
                </span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-md ${
                    user.sellerProfile?.isVerifiedSeller
                      ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-slate-200/70 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {user.sellerProfile?.isVerifiedSeller ? 'Verified Seller' : 'Buyer Account'}
                </span>
              </div>

              {user.sellerProfile?.isVerifiedSeller && (
                <div className="flex items-center justify-between pt-2 border-t border-amber-200/50 dark:border-white/10">
                  <span className="text-slate-500 dark:text-slate-400">Payout UPI ID</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-amber-200">
                    {user.sellerProfile.upiId}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-amber-200/50 dark:border-white/10">
                <span className="text-slate-500 dark:text-slate-400">Completed Sales</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {user.sellerProfile?.totalSales || 0}
                </span>
              </div>
            </div>

            {/* Quick Navigation Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  onOpenWallet();
                }}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/80 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border border-amber-300/60 dark:border-amber-500/25 text-xs font-bold text-slate-800 dark:text-amber-200 transition cursor-pointer"
              >
                <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Escrow Wallet
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenOrders();
                }}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/80 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border border-amber-300/60 dark:border-amber-500/25 text-xs font-bold text-slate-800 dark:text-amber-200 transition cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                My Orders
              </button>
            </div>

            {/* Sign Out Trigger */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                onClose();
                onRequestSignOut();
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-rose-600/20 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}