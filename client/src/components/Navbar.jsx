import { motion } from 'framer-motion';
import {
  PlusCircle,
  LayoutDashboard,
  Wallet,
  UserPlus,
  Sun,
  Moon,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const LIGHT_LOGO = '/verigear-light.png';
const DARK_LOGO = '/verigear-dark.png';

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenCreate,
  onOpenWallet,
  onOpenProfile,
}) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/70 dark:border-amber-500/15 bg-white/85 dark:bg-[#08090d]/85 backdrop-blur-xl transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo with Theme-Aware Image & Zoom-Within-Border */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab('market')}
          className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 group"
        >
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-300/90 dark:border-amber-500/40 bg-white dark:bg-[#0c0e14] flex items-center justify-center gold-glow shrink-0">
            <img
              src={theme === 'light' ? LIGHT_LOGO : DARK_LOGO}
              alt="VeriGear Logo"
              className="w-full h-full object-contain scale-[1.28] group-hover:scale-[1.35] transition-transform duration-300"
            />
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
              {/* Wallet Button (Amount hidden outside; visible only inside Wallet popup) */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenWallet}
                title="Open Escrow Vault & Wallet"
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-amber-50/80 hover:bg-amber-100/90 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-amber-300/80 dark:border-amber-500/25 text-xs font-bold text-slate-800 dark:text-amber-200 transition cursor-pointer"
              >
                <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="hidden sm:inline">Wallet</span>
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
                    <span className="hidden sm:inline">Explore</span>
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Orders</span>
                  </>
                )}
              </button>

              {/* Sell Gear CTA */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenCreate}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm gold-glow transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 stroke-[2.3]" />
                <span>
                  Sell<span className="hidden sm:inline"> Gear</span>
                </span>
              </motion.button>

              {/* Profile Icon Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenProfile}
                aria-label="Open Profile"
                title="Account Profile"
                className="p-1.5 sm:p-2 rounded-xl bg-amber-50/80 hover:bg-amber-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-amber-300/80 dark:border-amber-500/25 text-amber-800 dark:text-amber-300 transition cursor-pointer flex items-center justify-center"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 stroke-[2.3]" />
                )}
              </motion.button>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm gold-glow transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 stroke-[2.3]" />
              <span>Sign Up / Sign In</span>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}