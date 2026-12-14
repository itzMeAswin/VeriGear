import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X } from 'lucide-react';

export default function ConfirmSignOutModal({ onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 dark:bg-black/80 backdrop-blur-md p-3 sm:p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ type: 'spring', stiffness: 340, damping: 26 }}
          className="w-full max-w-sm rounded-3xl glass-gold-modal p-6 text-center"
        >
          <div className="flex justify-end -mt-2 -mr-2">
            <button
              onClick={onCancel}
              aria-label="Cancel"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-amber-200/40 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3 border border-rose-200 dark:border-rose-500/30">
            <LogOut className="w-5 h-5" />
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1.5">
            Are you sure?
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            You will be signed out of your VeriGear account and will need to sign in again to access your Escrow Vault and Orders.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onCancel}
              className="py-2.5 px-4 rounded-xl bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 border border-amber-300/60 dark:border-amber-500/25 text-xs font-bold text-slate-800 dark:text-slate-200 transition cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onConfirm}
              className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition cursor-pointer"
            >
              Yes, Sign Out
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}