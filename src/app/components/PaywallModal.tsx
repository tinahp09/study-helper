import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Crown, Check, Sparkles } from "lucide-react";
import { useSubscription, PaywallType } from "../context/SubscriptionContext";
import { useLanguage } from "../context/LanguageContext";

const FEATURE_ROWS = [
  { key: "uploads", free: "uploadsFree", pro: "uploadsPro" },
  { key: "summary", free: "summaryFree", pro: "summaryPro" },
  { key: "explain", free: "explainFree", pro: "explainPro" },
  { key: "flashcards", free: "flashcardsFree", pro: "flashcardsPro" },
  { key: "quiz", free: "quizFree", pro: "quizPro" },
  { key: "history", free: "historyFree", pro: "historyPro" },
  { key: "voice", free: "voiceFree", pro: "voicePro" },
] as const;

function getPaywallCopy(type: PaywallType, tr: (k: string, p?: Record<string, string | number>) => string, freeCount?: number, totalCount?: number) {
  const titles: Record<PaywallType, string> = {
    upload: tr("sub.paywall.uploadTitle"),
    voice: tr("sub.paywall.voiceTitle"),
    advanced: tr("sub.paywall.advancedTitle"),
    flashcards: tr("sub.paywall.flashcardsTitle"),
    quizTf: tr("sub.paywall.quizTfTitle"),
    quizLimit: tr("sub.paywall.quizLimitTitle"),
    history: tr("sub.paywall.historyTitle"),
  };
  const descs: Record<PaywallType, string> = {
    upload: tr("sub.paywall.uploadDesc"),
    voice: tr("sub.paywall.voiceDesc"),
    advanced: tr("sub.paywall.advancedDesc"),
    flashcards: tr("sub.paywall.flashcardsDesc", { free: freeCount ?? 5, total: totalCount ?? 0 }),
    quizTf: tr("sub.paywall.quizTfDesc"),
    quizLimit: tr("sub.paywall.quizLimitDesc"),
    history: tr("sub.paywall.historyDesc"),
  };
  return { title: titles[type], desc: descs[type] };
}

interface PaywallModalProps {
  freeCount?: number;
  totalCount?: number;
}

export function PaywallModal({ freeCount, totalCount }: PaywallModalProps) {
  const { paywallType, hidePaywall, upgradeToPro, isPro } = useSubscription();
  const { t: tr, dir } = useLanguage();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  if (!paywallType || isPro) return null;

  const { title, desc } = getPaywallCopy(paywallType, tr, freeCount, totalCount);

  const handleUpgrade = () => {
    upgradeToPro(billing);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-end justify-center"
        onClick={hidePaywall}
      >
        <div className="absolute inset-0 bg-black/50" />
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[430px] max-h-[90vh] bg-white rounded-t-3xl overflow-y-auto"
        >
          <div
            className="relative pt-8 pb-6 px-5 overflow-hidden"
            style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
          >
            <button
              onClick={hidePaywall}
              className={`absolute top-4 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center ${dir === "rtl" ? "left-4" : "right-4"}`}
            >
              <X size={16} className="text-white" />
            </button>
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
            <div className="absolute -bottom-12 -left-8 w-32 h-32 rounded-full bg-white/5" />

            <div className="relative flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mb-3">
                <Crown size={26} className="text-yellow-300" />
              </div>
              <h2 className="text-white text-lg" style={{ fontWeight: 700 }}>
                {title}
              </h2>
              <p className="text-white/70 text-sm mt-1.5 leading-relaxed">
                {desc}
              </p>
            </div>
          </div>

          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-800" style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                {tr("sub.upgradeTitle")}
              </h3>
            </div>

            <div className="flex gap-2 mb-4 bg-gray-50 rounded-2xl p-1">
              {(["monthly", "annual"] as const).map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => setBilling(cycle)}
                  className={`flex-1 py-2.5 rounded-xl text-sm transition-all relative ${
                    billing === cycle
                      ? "bg-white shadow-sm text-violet-600"
                      : "text-gray-400"
                  }`}
                  style={{ fontWeight: billing === cycle ? 600 : 400 }}
                >
                  {tr(`sub.${cycle}`)}
                  {cycle === "annual" && (
                    <span className={`absolute -top-1.5 text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full ${dir === "rtl" ? "left-1" : "right-1"}`} style={{ fontWeight: 700 }}>
                      {tr("sub.saveBadge")}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="bg-violet-50 rounded-2xl p-4 mb-4">
              <div className="text-center mb-3">
                <span className="text-violet-600" style={{ fontWeight: 800, fontSize: "1.8rem" }}>
                  {billing === "monthly" ? tr("sub.proMonthlyPrice") : tr("sub.proAnnualPrice")}
                </span>
                <span className="text-violet-400 text-sm">
                  {billing === "monthly" ? tr("sub.perMonth") : tr("sub.perYear")}
                </span>
                <span className="text-violet-400 text-xs block mt-0.5">{tr("sub.toman")}</span>
              </div>

              <div className="flex flex-col gap-2">
                {FEATURE_ROWS.map(({ key, pro }) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center shrink-0">
                      <Check size={12} className="text-violet-600" />
                    </div>
                    <span className="text-gray-600 text-xs flex-1">{tr(`sub.features.${key}`)}</span>
                    <span className="text-violet-600 text-xs" style={{ fontWeight: 600 }}>
                      {tr(`sub.features.${pro}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleUpgrade}
              className="w-full py-4 rounded-2xl text-white flex items-center justify-center gap-2 shadow-lg shadow-violet-200 active:scale-[0.97] transition-transform"
              style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
            >
              <Sparkles size={17} />
              <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{tr("sub.upgradeCta")}</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 mt-3 mb-2">
              <span className="text-gray-300 text-xs">{tr("sub.free")}</span>
              <span className="text-gray-200">·</span>
              <span className="text-gray-300 text-xs">{tr("sub.freePrice")}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
