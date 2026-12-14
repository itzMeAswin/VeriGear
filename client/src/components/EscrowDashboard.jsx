import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Truck, CheckCircle2, AlertOctagon, Clock, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

const STATUS_BADGE = {
  HELD_IN_ESCROW:
    'bg-amber-100/90 text-amber-900 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  SHIPPED:
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  RELEASED:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  DISPUTED:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
};

export default function EscrowDashboard({ onBackHome }) {
  const { refreshUser } = useAuth();
  const [tab, setTab] = useState('buying');
  const [orders, setOrders] = useState({ buying: [], selling: [] });
  const [trackingInputs, setTrackingInputs] = useState({});
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/escrow/my-orders');
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleShip = async (orderId) => {
    const trackingId = trackingInputs[orderId] || `BD${Math.floor(100000 + Math.random() * 900000)}`;
    await api.patch(`/escrow/${orderId}/ship`, { courierName: 'BlueDart', trackingId });
    loadOrders();
  };

  const handleRelease = async (orderId) => {
    await api.patch(`/escrow/${orderId}/release`);
    await refreshUser();
    loadOrders();
  };

  const handleDispute = async (orderId) => {
    const reason = prompt('Describe the condition mismatch against the Digital Passport:');
    if (!reason) return;
    await api.patch(`/escrow/${orderId}/dispute`, { reason });
    loadOrders();
  };

  const activeList = tab === 'buying' ? orders.buying : orders.selling;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      {/* Back Arrow Navigation */}
      <div className="mb-4">
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Back to Marketplace</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Escrow & Order Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real-time vault tracking, courier proofs, and verified payouts.
          </p>
        </div>

        <div className="flex p-1 rounded-xl bg-amber-100/60 dark:bg-slate-900 border border-amber-200/80 dark:border-slate-800 self-start sm:self-auto">
          {['buying', 'selling'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold capitalize transition cursor-pointer ${
                tab === t
                  ? 'text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab === t && (
                <motion.div
                  layoutId="escrowTabIndicator"
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 shadow-sm"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {t} ({orders[t].length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-amber-100/40 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : activeList.length === 0 ? (
        <div className="p-10 sm:p-12 rounded-3xl bg-white dark:bg-slate-900/60 border border-amber-200/70 dark:border-slate-800 text-center">
          <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-slate-800 dark:text-slate-200 font-bold text-sm">
            No {tab} escrow orders yet.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {tab === 'buying'
              ? 'Explore verified gear and lock funds safely in the Gold Escrow Vault.'
              : 'List a gadget with AI verification to start receiving escrow orders.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((order, idx) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3.5">
                  <img
                    src={order.listing?.images?.[0]?.url}
                    alt=""
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                      {order.listing?.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Vault Amount:{' '}
                      <span className="text-slate-900 dark:text-white font-bold">
                        ₹{formatINR(order.amount, true)}
                      </span>
                      {tab === 'selling' && (
                        <span className="block sm:inline sm:ml-2 font-semibold text-amber-700 dark:text-amber-400">
                          (Net Payout: ₹{formatINR(order.sellerPayout, true)})
                        </span>
                      )}
                    </p>
                    {order.trackingId && (
                      <p className="text-xs text-sky-600 dark:text-sky-400 mt-1 font-mono font-medium">
                        Tracking: {order.trackingId}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`self-start sm:self-auto px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                    STATUS_BADGE[order.escrowStatus] || ''
                  }`}
                >
                  {order.escrowStatus.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="py-3.5 space-y-2">
                {order.timeline.map((ev, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>{ev.note}</span>
                  </div>
                ))}
              </div>

              {tab === 'selling' && order.escrowStatus === 'HELD_IN_ESCROW' && (
                <div className="pt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="e.g., BD849201948"
                    value={trackingInputs[order._id] || ''}
                    onChange={(e) => setTrackingInputs({ ...trackingInputs, [order._id]: e.target.value })}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleShip(order._id)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Mark as Shipped</span>
                  </motion.button>
                </div>
              )}

              {tab === 'buying' && order.escrowStatus === 'SHIPPED' && (
                <div className="pt-3 flex flex-col sm:flex-row gap-2.5">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRelease(order._id)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs gold-glow cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Condition & Release Funds</span>
                  </motion.button>
                  <button
                    onClick={() => handleDispute(order._id)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-500/30 font-semibold text-xs cursor-pointer"
                  >
                    <AlertOctagon className="w-4 h-4" />
                    <span>Raise Dispute</span>
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}