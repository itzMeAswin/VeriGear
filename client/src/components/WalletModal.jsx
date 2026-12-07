import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Wallet,
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

const QUICK_AMOUNTS = [5000, 25000, 50000];

export default function WalletModal({ onClose }) {
  const { user, setUser } = useAuth();
  const [orders, setOrders] = useState({ buying: [], selling: [] });
  const [customAmount, setCustomAmount] = useState('');
  const [loadingTopup, setLoadingTopup] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        const { data } = await api.get('/escrow/my-orders');
        setOrders(data);
      } catch {
        // Ignore if empty
      }
    };
    fetchLedger();
  }, []);

  const lockedInEscrow = orders.buying
    .filter((o) => ['HELD_IN_ESCROW', 'SHIPPED', 'DISPUTED'].includes(o.escrowStatus))
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const totalEarned = orders.selling
    .filter((o) => o.escrowStatus === 'RELEASED')
    .reduce((sum, o) => sum + Number(o.sellerPayout || 0), 0);

  const handleTopUp = async (amountToAdd, action = 'add') => {
    setError('');
    setMessage('');
    setLoadingTopup(true);
    try {
      const { data } = await api.patch('/auth/wallet/topup', {
        amount: amountToAdd,
        action,
      });
      setUser(data.user);
      setCustomAmount('');
      setMessage(
        action === 'reset'
          ? 'Vault balance reset to ₹1,00,000.00'
          : `Added ₹${formatINR(amountToAdd)} to your Escrow Vault`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update wallet');
    } finally {
      setLoadingTopup(false);
    }
  };

  const recentLedger = [
    ...orders.buying.map((o) => ({
      id: o._id,
      type: 'DEBIT',
      title: o.listing?.title || 'Gadget Purchase',
      amount: o.amount,
      status: o.escrowStatus,
      date: o.createdAt,
    })),
    ...orders.selling.map((o) => ({
      id: o._id,
      type: 'CREDIT',
      title: o.listing?.title || 'Gadget Payout',
      amount: o.sellerPayout,
      status: o.escrowStatus,
      date: o.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-amber-200/90 dark:border-amber-500/25 overflow-hidden shadow-2xl gold-glow my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-amber-100 dark:border-slate-800 bg-amber-50/60 dark:bg-slate-950 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 shadow-sm">
                <Wallet className="w-4 h-4 stroke-[2.3]" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  Escrow Vault & Wallet
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user?.name} • {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 space-y-5 overflow-y-auto">
            {/* Main Balance Card */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-yellow-50/90 to-orange-100/70 dark:from-slate-950 dark:via-stone-900 dark:to-amber-950 p-5 border border-amber-300/80 dark:border-amber-500/30">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-amber-900/80 dark:text-amber-300/80 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Available Vault Balance
                </span>
                <button
                  onClick={() => handleTopUp(0, 'reset')}
                  disabled={loadingTopup}
                  title="Reset Demo Balance to ₹1,00,000.00"
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-slate-700 dark:text-amber-200 border border-amber-200/80 dark:border-amber-500/20 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
                ₹{formatINR(user?.demoWalletBalance, true)}
              </div>

              {/* Sub-Metrics: Locked vs Earned */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-amber-200/70 dark:border-amber-500/20">
                <div className="p-2.5 rounded-xl bg-white/75 dark:bg-black/25 border border-amber-200/60 dark:border-white/10">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    Held in Escrow
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-amber-200 mt-0.5">
                    ₹{formatINR(lockedInEscrow, true)}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-white/75 dark:bg-black/25 border border-amber-200/60 dark:border-white/10">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Seller Payouts
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-emerald-300 mt-0.5">
                    ₹{formatINR(totalEarned, true)}
                  </p>
                </div>
              </div>
            </div>

            {/* Feedback Alerts */}
            {message && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {message}
              </div>
            )}
            {error && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Instant Top-Up Controls (Supports Point Values) */}
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Add Demo Escrow Funds (Supports Decimal Point Values)
              </label>

              <div className="grid grid-cols-3 gap-2 mb-2.5">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={loadingTopup}
                    onClick={() => handleTopUp(amt)}
                    className="py-2 px-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-900 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/20 text-xs font-bold transition cursor-pointer"
                  >
                    +₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTopUp(customAmount);
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Enter exact amount (e.g. 1250.75)"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loadingTopup || !customAmount}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 font-extrabold text-xs flex items-center gap-1 gold-glow cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Add
                </motion.button>
              </form>
            </div>

            {/* Recent Vault Activity */}
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Recent Escrow Vault Activity
              </p>
              {recentLedger.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-center">
                  No escrow locks or payouts yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {recentLedger.map((tx) => (
                    <div
                      key={`${tx.type}-${tx.id}`}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            tx.type === 'CREDIT'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400'
                          }`}
                        >
                          {tx.type === 'CREDIT' ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {tx.title}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {tx.status.replaceAll('_', ' ')}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-extrabold shrink-0 ml-2 ${
                          tx.type === 'CREDIT'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-amber-300'
                        }`}
                      >
                        {tx.type === 'CREDIT' ? '+' : '-'}₹{formatINR(tx.amount, true)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}