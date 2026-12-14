import { Lock, Sparkles, Mail, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const LIGHT_LOGO = '/verigear-light.png';
const DARK_LOGO = '/verigear-dark.png';

export default function Footer({
  setActiveTab,
  setCategory,
  onOpenWallet,
  onOpenCreate,
  onOpenAuth,
  user,
}) {
  const { theme } = useTheme();

  const handleQuickCategory = (cat) => {
    setActiveTab('market');
    setCategory(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-amber-200/70 dark:border-amber-500/15 bg-white/85 dark:bg-[#08090d]/95 backdrop-blur-lg text-slate-600 dark:text-slate-400 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-300/90 dark:border-amber-500/40 bg-white dark:bg-[#0c0e14] flex items-center justify-center gold-glow shrink-0">
                <img
                  src={theme === 'light' ? LIGHT_LOGO : DARK_LOGO}
                  alt="VeriGear Logo"
                  className="w-full h-full object-contain scale-[1.28]"
                />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
                Veri<span className="gold-text-gradient">Gear</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              AI-verified peer-to-peer marketplace for pre-owned smartphones, laptops, cameras, and creator gear backed by Digital Authenticity Passports and milestone escrow protection.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20">
                <Sparkles className="w-3 h-3" /> Gemini Vision Audited
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20">
                <Lock className="w-3 h-3" /> Escrow Secured
              </span>
            </div>
          </div>

          {/* Quick Access Column */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white mb-3.5">
              Quick Access
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => handleQuickCategory('All')}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Explore Marketplace
                </button>
              </li>
              <li>
                <button
                  onClick={() => (user ? onOpenCreate() : onOpenAuth())}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Sell Verified Gear
                </button>
              </li>
              <li>
                <button
                  onClick={() => (user ? setActiveTab('dashboard') : onOpenAuth())}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Escrow Order Command Center
                </button>
              </li>
              <li>
                <button
                  onClick={() => (user ? onOpenWallet() : onOpenAuth())}
                  className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                >
                  Escrow Vault & Wallet
                </button>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white mb-3.5">
              Verified Categories
            </h4>
            <ul className="space-y-2 text-xs">
              {['Smartphones', 'Laptops', 'Cameras & Lenses', 'Audio & Gaming'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => handleQuickCategory(cat)}
                    className="hover:text-amber-700 dark:hover:text-amber-400 transition cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Contact Column */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white mb-3.5">
              Support & Compliance
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>support@verigear.in</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Chennai, Tamil Nadu, India</span>
              </li>
              <li className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 leading-relaxed">
                4% platform escrow protection fee applies only upon successful buyer verification.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 pt-6 border-t border-amber-200/60 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} VeriGear Technologies. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Escrow Protection Policy</span>
            <span>AI Grading Standards</span>
            <span>Terms & Privacy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}