import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BrainCircuit, Smile, GraduationCap, FlaskConical, ChevronDown, Lock } from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { useSubscription } from "../context/SubscriptionContext";

type Level = "eli12" | "normal" | "advanced";

const LEVELS: { id: Level; label: string; emoji: string; icon: React.ElementType; color: string; bg: string; desc: string }[] = [
  {
    id: "eli12",
    label: "simple",
    emoji: "🧒",
    icon: Smile,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    desc: "Simple & fun",
  },
  {
    id: "normal",
    label: "normal",
    emoji: "📚",
    icon: GraduationCap,
    color: "text-violet-600",
    bg: "bg-violet-100",
    desc: "Standard level",
  },
  {
    id: "advanced",
    label: "advanced",
    emoji: "🔬",
    icon: FlaskConical,
    color: "text-indigo-600",
    bg: "bg-indigo-100",
    desc: "Deep dive",
  },
];

function formatText(text: string) {
  // Simple markdown-like formatter
  return text.split("\n").map((line, i) => {
    const boldLine = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    return (
      <span key={i} dangerouslySetInnerHTML={{ __html: boldLine + (i < text.split("\n").length - 1 ? "<br/>" : "") }} />
    );
  });
}

export function ExplainTab() {
  const { currentSession } = useStudy();
  const { t: tr } = useLanguage();
  const { isPro, showPaywall } = useSubscription();
  const [level, setLevel] = useState<Level>("normal");

  if (!currentSession) return null;
  const { explanations } = currentSession;

  const currentLevel = LEVELS.find((l) => l.id === level)!;
  const explanation = explanations[level];

  return (
    <div className="flex flex-col gap-4">
      {/* Level selector */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-4 shadow-sm shadow-violet-50"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-xl bg-violet-100 flex items-center justify-center">
            <BrainCircuit size={14} className="text-violet-600" />
          </div>
          <p className="text-gray-700 text-sm" style={{ fontWeight: 600 }}>{tr("explain.chooseLevel")}</p>
        </div>
        <div className="flex gap-2">
          {LEVELS.map((l) => {
            const locked = l.id === "advanced" && !isPro;
            return (
              <button
                key={l.id}
                onClick={() => {
                  if (locked) {
                    showPaywall("advanced");
                    return;
                  }
                  setLevel(l.id);
                }}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition-all relative ${
                  level === l.id && !locked
                    ? "border-violet-300 bg-violet-50"
                    : locked
                    ? "border-gray-100 bg-gray-50 opacity-70"
                    : "border-gray-100 bg-gray-50"
                }`}
              >
                {locked && (
                  <div className="absolute top-1.5 right-1.5">
                    <Lock size={10} className="text-gray-400" />
                  </div>
                )}
                <span style={{ fontSize: "1.2rem" }}>{l.emoji}</span>
                <span
                  className={`text-xs ${level === l.id && !locked ? "text-violet-700" : locked ? "text-gray-400" : "text-gray-500"}`}
                  style={{ fontWeight: level === l.id && !locked ? 700 : 400 }}
                >
                  {tr(`explain.levels.${l.label}`)}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Explanation content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={level}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl p-5 shadow-sm shadow-violet-50"
        >
          {/* Level badge */}
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-8 h-8 rounded-xl ${currentLevel.bg} flex items-center justify-center`}>
              <currentLevel.icon size={15} className={currentLevel.color} />
            </div>
            <div>
              <p className="text-gray-800 text-sm" style={{ fontWeight: 700 }}>
                {currentLevel.emoji} {tr(`explain.levels.${currentLevel.label}`)}
              </p>
              <p className="text-gray-400 text-xs">{currentLevel.desc}</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-gray-700 text-sm leading-relaxed">{formatText(explanation)}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Level comparison hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-2xl p-3.5"
      >
        <ChevronDown size={14} className="text-amber-500 shrink-0" />
        <p className="text-amber-700 text-xs leading-relaxed">
          {tr("explain.hint")}
        </p>
      </motion.div>
    </div>
  );
}
