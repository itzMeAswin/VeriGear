import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Search, Lock, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import api from './api/axios';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import PassportModal from './components/PassportModal';
import CreateListingModal from './components/CreateListingModal';
import EscrowDashboard from './components/EscrowDashboard';
import WalletModal from './components/WalletModal';
import ProfileModal from './components/ProfileModal';
import ConfirmSignOutModal from './components/ConfirmSignOutModal';
import Footer from './components/Footer';
import { formatINR } from './utils/formatCurrency';

const CATEGORIES = ['All', 'Smartphones', 'Laptops', 'Cameras & Lenses', 'Audio & Gaming'];
const GRADES = ['All', 'Mint', 'Grade A', 'Grade B', 'Fair'];

const GRADE_STYLES = {
  Mint: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 border-amber-300',
  'Grade A': 'bg-slate-900/90 text-amber-300 border-amber-400/50',
  'Grade B': 'bg-slate-800/90 text-slate-200 border-slate-600',
  Fair: 'bg-orange-600/95 text-white border-orange-400',
};

export default function App() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('market');
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState('All');
  const [grade, setGrade] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedListing, setSelectedListing] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/listings', { params: { category, grade } });
      setListings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [category, grade]);

  const filteredListings = listings.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.modelName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirmLogout = () => {
    logout();
    setShowSignOutConfirm(false);
    setActiveTab('market');
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#08090d] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setShowAuth(true)}
        onOpenCreate={() => setShowCreate(true)}
        onOpenWallet={() => setShowWallet(true)}
        onOpenProfile={() => setShowProfile(true)}
      />

      {activeTab === 'dashboard' ? (
        <div className="flex-1">
          <EscrowDashboard onBackHome={() => setActiveTab('market')} />
        </div>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8">
          {/* Glow Gold Hero Banner */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-amber-50/95 to-orange-100/70 dark:from-slate-950 dark:via-stone-900 dark:to-amber-950 text-slate-900 dark:text-white p-6 sm:p-8 md:p-10 mb-7 sm:mb-8 border border-amber-300/80 dark:border-amber-500/30 gold-glow transition-colors duration-300"
          >
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100/90 dark:bg-amber-400/15 backdrop-blur-md border border-amber-300 dark:border-amber-400/35 text-amber-900 dark:text-amber-300 text-[11px] sm:text-xs font-bold mb-4">
                Gemini Vision Graded • Escrow Protected Marketplace
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] mb-3 text-slate-900 dark:text-white">
                Pre-Owned Creator Gear,{' '}
                <span className="bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 dark:from-amber-200 dark:via-yellow-400 dark:to-amber-500 bg-clip-text text-transparent">
                  Verified by AI.
                </span>
              </h1>

              <p className="text-slate-600 dark:text-stone-300 text-xs sm:text-base leading-relaxed mb-6">
                Every device passes multi-angle AI cosmetic inspection and ships with a Digital Authenticity Passport. Your payment stays locked in Escrow until you confirm delivery.
              </p>

              <div className="flex flex-wrap gap-2.5 sm:gap-3 text-[11px] sm:text-xs font-semibold">
                <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 dark:bg-white/5 backdrop-blur-sm border border-amber-300/80 dark:border-amber-400/20 text-slate-800 dark:text-amber-100">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" /> Objective AI Condition Grade
                </span>
                <span className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 dark:bg-white/5 backdrop-blur-sm border border-amber-300/80 dark:border-amber-400/20 text-slate-800 dark:text-amber-100">
                  <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" /> Escrow Held Until Delivery
                </span>
              </div>
            </div>

            <motion.div
              animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-12 -top-16 w-72 h-72 rounded-full bg-amber-300/45 dark:bg-amber-400/30 blur-3xl"
            />
            <div className="pointer-events-none absolute right-24 -bottom-24 w-72 h-72 rounded-full bg-yellow-400/35 dark:bg-yellow-600/25 blur-3xl" />
          </motion.div>

          {/* Row-Wise Category Filter, Search & AI Grade Rank Selection */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-6">
            {/* Category Pills Row */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 shrink-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    category === cat
                      ? 'text-slate-950'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-amber-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {category === cat && (
                    <motion.div
                      layoutId="activeCategoryPill"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 shadow-sm"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              ))}
            </div>

            {/* Search Input & AI Grade Rank Selector Row */}
            <div className="flex flex-row items-center gap-2.5 w-full xl:w-auto">
              <div className="relative flex-1 xl:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g., iPhone 15 Pro, Sony A7 IV"
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  aria-label="Filter by AI Grade"
                  className="bg-transparent font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g} className="dark:bg-slate-900">
                      {g === 'All' ? 'All AI Grades' : `Rank: ${g}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Responsive Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-80 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/50 dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-10 sm:p-14 rounded-3xl bg-white dark:bg-slate-900/50 border border-amber-200/70 dark:border-slate-800 text-center shadow-sm"
            >
              <Search className="w-9 h-9 text-amber-500 mx-auto mb-2.5" />
              <p className="text-slate-800 dark:text-slate-200 font-bold text-sm sm:text-base">
                No verified listings match your filter.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Click "Sell Gear" in the top bar to publish an AI-graded gadget with a Digital Passport.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredListings.map((item, idx) => {
                const aiGrade = item.verificationPassport?.aiGrade || 'Grade A';
                const rawScore = Number(item.verificationPassport?.confidenceScore ?? 95);
                const verifiedPercent =
                  rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);

                return (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.35 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setSelectedListing(item)}
                    className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/60 overflow-hidden shadow-sm gold-glow-hover transition-all duration-300 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-950 overflow-hidden">
                        <img
                          src={item.images?.[0]?.url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span
                          className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg backdrop-blur-md border text-xs font-extrabold flex items-center gap-1 shadow-sm ${
                            GRADE_STYLES[aiGrade] || GRADE_STYLES['Grade A']
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {aiGrade}
                        </span>
                        <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-md bg-white/90 dark:bg-slate-950/85 backdrop-blur-md text-[11px] font-semibold text-slate-800 dark:text-amber-200 border border-amber-200/70 dark:border-amber-500/20">
                          {verifiedPercent}% Verified
                        </span>
                      </div>

                      <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                          {item.category}
                        </p>
                        <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white mb-1.5 line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {item.verificationPassport?.inspectorSummary}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 py-3.5 bg-amber-50/40 dark:bg-slate-950/70 border-t border-amber-100/80 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                          Escrow Price
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          ₹{formatINR(item.price, false)}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                        Inspect Passport →
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* Complete Professional Footer */}
      <Footer
        setActiveTab={setActiveTab}
        setCategory={setCategory}
        onOpenWallet={() => setShowWallet(true)}
        onOpenCreate={() => setShowCreate(true)}
        onOpenAuth={() => setShowAuth(true)}
        user={user}
      />

      {/* Modals */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showWallet && <WalletModal onClose={() => setShowWallet(false)} />}
      {showProfile && (
        <ProfileModal
          onClose={() => setShowProfile(false)}
          onOpenWallet={() => setShowWallet(true)}
          onOpenOrders={() => setActiveTab('dashboard')}
          onRequestSignOut={() => setShowSignOutConfirm(true)}
        />
      )}
      {showSignOutConfirm && (
        <ConfirmSignOutModal
          onConfirm={handleConfirmLogout}
          onCancel={() => setShowSignOutConfirm(false)}
        />
      )}
      {showCreate && (
        <CreateListingModal
          onClose={() => setShowCreate(false)}
          onCreated={fetchListings}
        />
      )}
      {selectedListing && (
        <PassportModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onRequireAuth={() => setShowAuth(true)}
          onPurchaseSuccess={() => {
            fetchListings();
            setActiveTab('dashboard');
          }}
        />
      )}
    </div>
  );
}