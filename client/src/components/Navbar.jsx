import { motion } from 'framer-motion';
import {
  ShieldCheck,
  PlusCircle,
  LayoutDashboard,
  Wallet,
  LogOut,
  UserCheck,
  Sun,
  Moon,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { formatINR } from '../utils/formatCurrency';

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenCreate,
  onOpenWallet,
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/70 dark:border-amber-500/15 bg-white/85 dark:bg-[#08090d]/85 backdrop-blur-xl transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Clean Brand Logo (No Extra Badge Next to Title) */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab('market')}
          className="flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer shrink-0"
        >
          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 text-slate-950 gold-glow">
            <ShieldCheck className="w-5 h-5 stroke-[2.4]" />
          </div>
          <span className="font-extrabold text-base sm:text-xl tracking-tight text-slate-900 dark:text-white">
            Veri<span className="gold-text-gradient">Gear</span>
          </span>
        </motion.button>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Theme Switcher */}
          <motion.button
            whileHover={{ rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="p-2 sm:p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/80 text-amber-800 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/20 transition cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </motion.button>

          {user ? (
            <>
              {/* Clickable Interactive Escrow Wallet Pill */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenWallet}
                title="Open Escrow Vault & Wallet"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50/80 hover:bg-amber-100/90 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-amber-300/80 dark:border-amber-500/25 text-xs transition cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="hidden md:inline text-slate-500 dark:text-slate-400">Vault:</span>
                <span className="font-extrabold text-slate-900 dark:text-amber-200">
                  ₹{formatINR(user.demoWalletBalance, true)}
                </span>
              </motion.button>

              {/* Orders / Explore Toggle */}
              <button
                onClick={() => setActiveTab(activeTab === 'dashboard' ? 'market' : 'dashboard')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 shadow-md'
                    : 'bg-white hover:bg-amber-50/60 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {activeTab === 'dashboard' ? (
                  <>
                    <Store className="w-4 h-4" />
                    <span className="hidden xs:inline">Explore</span>
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden xs:inline">Orders</span>
                  </>
                )}
              </button>

              {/* Glow Gold Sell CTA */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenCreate}
                className="relative overflow-hidden flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm gold-glow transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 stroke-[2.3]" />
                <span>
                  Sell<span className="hidden sm:inline"> Gear</span>
                </span>
              </motion.button>

              {/* Logout */}
              <button
                onClick={logout}
                title={`Sign out (${user.name})`}
                className="p-2 sm:p-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 dark:bg-slate-900 dark:hover:bg-rose-500/15 dark:text-slate-400 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm gold-glow transition cursor-pointer"
            >
              <UserCheck className="w-4 h-4 stroke-[2.3]" />
              <span>Sign In</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Clickable Mobile Wallet Bar (< 640px) */}
      {user && (
        <button
          onClick={onOpenWallet}
          className="w-full sm:hidden flex items-center justify-between px-4 py-2 bg-amber-50/90 hover:bg-amber-100/80 dark:bg-amber-500/10 border-t border-amber-200/70 dark:border-amber-500/20 text-[11px] transition cursor-pointer"
        >
          <span className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Escrow Vault (Tap to Manage)
          </span>
          <span className="font-extrabold text-slate-900 dark:text-amber-300">
            ₹{formatINR(user.demoWalletBalance, true)}
          </span>
        </button>
      )}
    </header>
  );
}