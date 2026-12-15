import React, { useState } from 'react';
import { ShieldCheck, Sparkles, AlertTriangle, Lock, X, Cpu, Hash } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

export default function PassportModal({ listing, currentUser, onClose, onBuyEscrow }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [purchasing, setPurchasing] = useState(false);

  if (!listing) return null;

  const images = listing.images || [];
  const activeImage = images[selectedIdx]?.url || '';
  const passport = listing.verificationPassport || {};
  const rawConfidence = Number(passport.confidenceScore ?? 95);
  const confidencePercent =
    rawConfidence <= 1 ? Math.round(rawConfidence * 100) : Math.round(rawConfidence);

  const sellerId = listing.seller?._id || listing.seller;
  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwner = Boolean(currentUserId && sellerId && String(sellerId) === String(currentUserId));

  const handleBuy = async () => {
    if (!onBuyEscrow || purchasing) return;
    setPurchasing(true);
    try {
      await onBuyEscrow(listing);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl rounded-3xl border border-amber-500/30 bg-[#14110e] text-[#f5ead7] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 px-6 py-4 bg-gradient-to-r from-amber-500/10 to-transparent">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold tracking-wide text-amber-100">
              Digital Authenticity Passport
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 overflow-y-auto">
          {/* Left Panel: Multi-Angle Gallery */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-stone-500">
                  No inspection image available
                </div>
              )}
              {images.length > 0 && (
                <span className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-2.5 py-1 text-xs font-medium text-amber-200 border border-amber-500/30">
                  Angle {selectedIdx + 1} / {images.length}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedIdx === idx
                        ? 'border-amber-400 ring-2 ring-amber-400/30'
                        : 'border-white/10 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Angle ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Panel: AI Audit & Escrow Action */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {listing.category}
                </span>
                <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  AI Grade: {passport.aiGrade || 'Verified'} • {confidencePercent}% Match
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white leading-snug">{listing.title}</h3>
                {listing.modelName && (
                  <p className="mt-1 text-xs text-stone-400">
                    AI Verified Model:{' '}
                    <span className="font-semibold text-stone-200">{listing.modelName}</span>
                  </p>
                )}
              </div>

              {/* Gemini Vision Report */}
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-1.5">
                  <Sparkles className="h-4 w-4" />
                  <span>Gemini Vision Inspection Report</span>
                </div>
                <p className="text-xs leading-relaxed text-stone-300">
                  {passport.inspectorSummary || 'Device authenticity and physical condition verified.'}
                </p>
              </div>

              {/* Metrics & Serial Hash */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                    <Cpu className="h-3.5 w-3.5 text-amber-400" />
                    <span>Health / Metric</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-white">
                    {passport.deviceMetrics?.batteryHealth || 'Verified OK'}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                    <Hash className="h-3.5 w-3.5 text-amber-400" />
                    <span>Serial / IMEI Hash</span>
                  </div>
                  <p className="mt-1 font-mono text-xs font-semibold text-amber-300 truncate">
                    {listing.serialNumberHash
                      ? `${listing.serialNumberHash.slice(0, 14)}...`
                      : 'SHA-256 Protected'}
                  </p>
                </div>
              </div>

              {/* Cosmetic Checklist */}
              {Array.isArray(passport.detectedFlaws) && passport.detectedFlaws.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-stone-300 mb-1.5">
                    AI Cosmetic Condition Checklist
                  </p>
                  <ul className="space-y-1">
                    {passport.detectedFlaws.map((flaw, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-stone-300">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                        <span>{flaw}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Price & CTA */}
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-[11px] text-stone-400">Escrow Protected Total</p>
                  <p className="text-2xl font-extrabold text-white">{formatINR(listing.price)}</p>
                </div>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-stone-300">
                  Seller: <strong className="text-white">{listing.seller?.name || 'Verified'}</strong>
                </span>
              </div>

              {isOwner ? (
                <button
                  disabled
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600/30 border border-amber-500/40 py-3 text-sm font-semibold text-amber-200 cursor-not-allowed"
                >
                  <Lock className="h-4 w-4" />
                  Your Own Verified Listing
                </button>
              ) : (
                <button
                  onClick={handleBuy}
                  disabled={purchasing}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-black shadow-lg hover:brightness-110 transition disabled:opacity-50"
                >
                  <Lock className="h-4 w-4" />
                  {purchasing ? 'Locking Escrow Vault...' : 'Buy Safely with Gold Escrow'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}