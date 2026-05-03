import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, RotateCcw, Grid3X3, ArrowLeft, Lock, Crown } from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { useSubscription } from "../context/SubscriptionContext";

export function FlashcardsTab() {
  const { currentSession } = useStudy();
  const { t: tr } = useLanguage();
  const { isPro, freeFlashcardLimit, showPaywall } = useSubscription();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [viewMode, setViewMode] = useState<"card" | "grid">("card");

  if (!currentSession) return null;
  const allFlashcards = currentSession.flashcards;
  const isTruncated = !isPro && allFlashcards.length > freeFlashcardLimit;
  const flashcards = isTruncated ? allFlashcards.slice(0, freeFlashcardLimit) : allFlashcards;
  const total = flashcards.length;
  const totalAll = allFlashcards.length;
  const card = flashcards[currentIndex];

  const goNext = () => {
    if (currentIndex < total - 1) {
      setDirection(1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((i) => i + 1), 100);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((i) => i - 1), 100);
    }
  };

  const progress = ((currentIndex + 1) / total) * 100;

  return (
    <div className="flex flex-col gap-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">
          <span className="text-violet-600" style={{ fontWeight: 700 }}>{currentIndex + 1}</span>
          <span> / {total} {tr("flashcards.cards")}</span>
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode(viewMode === "card" ? "grid" : "card")}
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
              viewMode === "grid" ? "bg-violet-100 text-violet-600" : "bg-white text-gray-400 shadow-sm"
            }`}
          >
            {viewMode === "grid" ? <ArrowLeft size={14} /> : <Grid3X3 size={14} />}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, #7C3AED, #4F46E5)" }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      {viewMode === "card" ? (
        <>
          {/* Flip Card */}
          <div className="flex justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ duration: 0.22 }}
                className="w-full"
                style={{ perspective: "1000px" }}
              >
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="relative cursor-pointer select-none"
                  style={{
                    height: "240px",
                    transformStyle: "preserve-3d",
                    transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-6 shadow-lg shadow-violet-100"
                    style={{
                      backfaceVisibility: "hidden",
                      background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)",
                    }}
                  >
                    <div className="absolute top-4 right-4 bg-white/20 rounded-full px-2.5 py-1 text-white text-xs" style={{ fontWeight: 600 }}>
                      {tr("flashcards.question")}
                    </div>
                    <p className="text-white text-center text-base leading-relaxed" style={{ fontWeight: 600 }}>
                      {card.front}
                    </p>
                    <div className="absolute bottom-4 flex items-center gap-1.5 text-white/60 text-xs">
                      <RotateCcw size={11} />
                      {tr("flashcards.tapToReveal")}
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    className="absolute inset-0 rounded-3xl bg-white flex flex-col items-center justify-center p-6 shadow-lg shadow-violet-100 border border-violet-100"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <div className="absolute top-4 right-4 bg-violet-100 rounded-full px-2.5 py-1 text-violet-600 text-xs" style={{ fontWeight: 600 }}>
                      {tr("flashcards.answer")}
                    </div>
                    <p className="text-gray-700 text-center text-sm leading-relaxed whitespace-pre-line" style={{ fontWeight: 500 }}>
                      {card.back}
                    </p>
                    <div className="absolute bottom-4 flex items-center gap-1.5 text-gray-300 text-xs">
                      <RotateCcw size={11} />
                      {tr("flashcards.tapToFlipBack")}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border transition-all ${
                currentIndex === 0
                  ? "border-gray-100 bg-gray-50 text-gray-300"
                  : "border-gray-200 bg-white text-gray-600 active:scale-95"
              }`}
            >
              <ChevronLeft size={16} />
              <span className="text-sm" style={{ fontWeight: 600 }}>{tr("flashcards.prev")}</span>
            </button>

            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-500 active:scale-95 transition-transform"
            >
              <RotateCcw size={17} />
            </button>

            <button
              onClick={goNext}
              disabled={currentIndex === total - 1}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl transition-all ${
                currentIndex === total - 1
                  ? "bg-gray-100 text-gray-300"
                  : "text-white active:scale-95 shadow-md shadow-violet-200"
              }`}
              style={
                currentIndex < total - 1
                  ? { background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }
                  : {}
              }
            >
              <span className="text-sm" style={{ fontWeight: 600 }}>{tr("flashcards.next")}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 gap-3">
          {flashcards.map((fc, i) => (
            <motion.div
              key={fc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => { setCurrentIndex(i); setIsFlipped(false); setViewMode("card"); }}
              className="bg-white rounded-2xl p-4 shadow-sm shadow-violet-50 cursor-pointer active:scale-[0.98] transition-transform border border-transparent hover:border-violet-200"
            >
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-violet-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-violet-600 text-xs" style={{ fontWeight: 700 }}>{i + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="text-gray-800 text-sm mb-1.5" style={{ fontWeight: 600 }}>{fc.front}</p>
                  <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{fc.back}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Reset hint */}
      {viewMode === "card" && (
        <button
          onClick={() => { setCurrentIndex(0); setIsFlipped(false); }}
          className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-gray-50 text-gray-400 text-sm active:scale-95 transition-transform"
        >
          <RotateCcw size={13} />
          <span style={{ fontWeight: 500 }}>{tr("flashcards.startOver")}</span>
        </button>
      )}

      {isTruncated && (
        <button
          onClick={() => showPaywall("flashcards")}
          className="flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 text-violet-600 active:scale-[0.97] transition-transform"
        >
          <Crown size={16} />
          <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>
            {tr("sub.paywall.flashcardsTitle")} ({freeFlashcardLimit}/{totalAll})
          </span>
        </button>
      )}
    </div>
  );
}