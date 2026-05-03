import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  FileText,
  BrainCircuit,
  BookOpen,
  Zap,
  Sparkles,
} from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { SummaryTab } from "./SummaryTab";
import { ExplainTab } from "./ExplainTab";
import { FlashcardsTab } from "./FlashcardsTab";
import { QuizTab } from "./QuizTab";

type Tab = "summary" | "explain" | "flashcards" | "quiz";

const TABS: { id: Tab; label: string; icon: React.ElementType; color: string }[] = [
  { id: "summary", label: "summary", icon: FileText, color: "text-violet-600" },
  { id: "explain", label: "explain", icon: BrainCircuit, color: "text-indigo-600" },
  { id: "flashcards", label: "flashcards", icon: BookOpen, color: "text-pink-600" },
  { id: "quiz", label: "quiz", icon: Zap, color: "text-amber-600" },
];

function ProcessingView() {
  const { processingProgress, processingStep } = useStudy();
  const { t: tr } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen">
      <div
        className="pt-14 pb-8 px-5"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        <h1 className="text-white" style={{ fontWeight: 700, fontSize: "1.3rem" }}>
          {tr("processing.done")}
        </h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
        {/* Animated loader */}
        <div className="relative w-28 h-28">
          <div className="absolute inset-0 rounded-full border-4 border-violet-100" />
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-transparent border-t-violet-500"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles size={32} className="text-violet-400" />
          </div>
        </div>

        {/* Progress */}
        <div className="w-full">
          <div className="flex justify-between mb-2">
            <span className="text-gray-600 text-sm" style={{ fontWeight: 500 }}>{processingStep}</span>
            <span className="text-violet-600 text-sm" style={{ fontWeight: 700 }}>{Math.round(processingProgress)}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #7C3AED, #4F46E5)" }}
              animate={{ width: `${processingProgress}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
        </div>

        <p className="text-gray-400 text-sm text-center leading-relaxed">
          {tr("processing.description")}
        </p>
      </div>
    </div>
  );
}

function EmptyView() {
  const navigate = useNavigate();
  const { t: tr } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen">
      <div
        className="pt-14 pb-8 px-5"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        <h1 className="text-white" style={{ fontWeight: 700, fontSize: "1.3rem" }}>
          {tr("results.title")}
        </h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 gap-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-violet-50 flex items-center justify-center">
          <Sparkles size={34} className="text-violet-300" />
        </div>
        <div>
          <p className="text-gray-700 mb-1.5" style={{ fontWeight: 700, fontSize: "1.05rem" }}>
            {tr("results.noResults")}
          </p>
          <p className="text-gray-400 text-sm leading-relaxed">
            {tr("results.noResultsDesc")}
          </p>
        </div>
        <button
          onClick={() => navigate("/")}
          className="px-8 py-3.5 rounded-2xl text-white shadow-md shadow-violet-200 active:scale-[0.97] transition-transform"
          style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)", fontWeight: 700 }}
        >
          {tr("results.uploadButton")}
        </button>
      </div>
    </div>
  );
}

export function ResultsPage() {
  const { hasResults, isProcessing, currentSession } = useStudy();
  const navigate = useNavigate();
  const { t: tr, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>("summary");

  if (isProcessing) return <ProcessingView />;
  if (!hasResults || !currentSession) return <EmptyView />;

  const renderTab = () => {
    switch (activeTab) {
      case "summary": return <SummaryTab />;
      case "explain": return <ExplainTab />;
      case "flashcards": return <FlashcardsTab />;
      case "quiz": return <QuizTab />;
    }
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div
        className="pt-12 pb-5 px-5 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-white/70 mb-4 text-sm active:opacity-70 transition-opacity"
        >
          <ArrowLeft size={15} />
          {tr("results.newUpload")}
        </button>
        <h1 className="text-white relative" style={{ fontWeight: 800, fontSize: "1.5rem", lineHeight: 1.2 }}>
          {currentSession.title}
        </h1>
        <p className="text-white/60 text-xs mt-1.5 flex items-center gap-1.5">
          <FileText size={11} />
          {currentSession.source}
        </p>

        {/* Stats row */}
        <div className="flex gap-3 mt-3.5 relative">
          {[
            { labelKey: "flashcards", value: currentSession.flashcards.length },
            { labelKey: "questions", value: currentSession.quiz.length },
            { labelKey: "keyPoints", value: currentSession.summary.keyPoints.length },
          ].map((stat) => (
            <div key={stat.labelKey} className="flex flex-col items-center bg-white/15 rounded-2xl px-3.5 py-2">
              <span className="text-white text-sm" style={{ fontWeight: 700 }}>{stat.value}</span>
              <span className="text-white/60 text-xs">{tr(`results.stats.${stat.labelKey}`)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="bg-white shadow-sm shadow-violet-50 px-4 pt-3 pb-0 sticky top-0 z-20">
        <div className="flex gap-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 relative transition-all`}
            >
              <Icon
                size={16}
                className={activeTab === id ? "text-violet-600" : "text-gray-300"}
                strokeWidth={activeTab === id ? 2.5 : 1.8}
              />
              <span
                className={`text-xs transition-all ${activeTab === id ? "text-violet-600" : "text-gray-400"}`}
                style={{ fontWeight: activeTab === id ? 700 : 400 }}
              >
                {tr(`results.${label}`)}
              </span>
              {activeTab === id && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(90deg, #7C3AED, #4F46E5)" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}