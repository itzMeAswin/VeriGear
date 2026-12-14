import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Wallet,
  Lock,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

export default function WalletModal({ onClose }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState({ buying: [], selling: [] });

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
    .reduce((sum, o) => sum + Math.max(0, Number(o.amount || 0)), 0);

  const totalEarned = orders.selling
    .filter((o) => o.escrowStatus === 'RELEASED')
    .reduce((sum, o) => sum + Math.max(0, Number(o.sellerPayout || 0)), 0);

  const recentLedger = [
    ...orders.buying.map((o) => ({
      id: o._id,
      type: 'DEBIT',
      title: o.listing?.title || 'Gadget Purchase',
      amount: Math.max(0, Number(o.amount || 0)),
      status: o.escrowStatus,
      date: o.createdAt,
    })),
    ...orders.selling.map((o) => ({
      id: o._id,
      type: 'CREDIT',
      title: o.listing?.title || 'Gadget Payout',
      amount: Math.max(0, Number(o.sellerPayout || 0)),
      status: o.escrowStatus,
      date: o.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-lg rounded-3xl glass-gold-modal overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-amber-300/40 dark:border-amber-500/20 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 shadow-sm">
                <Wallet className="w-4 h-4 stroke-[2.3]" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  Escrow Vault & Wallet
                </h2>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {user?.name} • {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Wallet"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-amber-200/40 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 space-y-5 overflow-y-auto">
            {/* Main Balance Card */}
            <div className="rounded-2xl bg-white/75 dark:bg-black/35 p-5 border border-amber-300/70 dark:border-amber-500/25">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Available Wallet Balance
                </span>
                {user?.sellerProfile?.upiId && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-amber-100/80 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300">
                    UPI: {user.sellerProfile.upiId}
                  </span>
                )}
              </div>

              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
                ₹{formatINR(user?.demoWalletBalance, true)}
              </div>

              {/* Sub-Metrics: Locked vs Earned */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-amber-200/70 dark:border-amber-500/20">
                <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-white/5 border border-amber-200/60 dark:border-white/10">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    Held in Escrow
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-amber-200 mt-0.5">
                    ₹{formatINR(lockedInEscrow, true)}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-white/5 border border-amber-200/60 dark:border-white/10">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Released Payouts
                  </span>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-emerald-300 mt-0.5">
                    ₹{formatINR(totalEarned, true)}
                  </p>
                </div>
              </div>
            </div>

            {/* Escrow Settlement Notice */}
            <div className="p-3.5 rounded-2xl bg-white/65 dark:bg-black/25 border border-amber-300/50 dark:border-amber-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Escrow payouts from verified sales are credited automatically upon buyer delivery confirmation and settled to your linked UPI ID.
            </div>

            {/* Transaction Ledger */}
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Escrow Transaction Ledger
              </p>
              {recentLedger.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 p-4 rounded-xl bg-white/60 dark:bg-black/25 border border-amber-200/60 dark:border-amber-500/15 text-center">
                  No escrow transactions recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {recentLedger.map((tx) => (
                    <div
                      key={`${tx.type}-${tx.id}`}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/75 dark:bg-black/30 border border-amber-200/70 dark:border-amber-500/15 text-xs"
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