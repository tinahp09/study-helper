import { motion } from "motion/react";
import { CheckCircle2, Star, BookMarked, Lightbulb } from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";

export function SummaryTab() {
  const { currentSession } = useStudy();
  const { t: tr } = useLanguage();
  if (!currentSession) return null;

  const { summary } = currentSession;

  return (
    <div className="flex flex-col gap-4">
      {/* Short Summary */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white rounded-3xl p-5 shadow-sm shadow-violet-50"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center">
            <BookMarked size={15} className="text-violet-600" />
          </div>
          <h3 className="text-gray-800" style={{ fontSize: "0.92rem", fontWeight: 700 }}>
            {tr("summary.title")}
          </h3>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">{summary.shortSummary}</p>
      </motion.div>

      {/* Key Points */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl p-5 shadow-sm shadow-violet-50"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Lightbulb size={15} className="text-indigo-600" />
          </div>
          <h3 className="text-gray-800" style={{ fontSize: "0.92rem", fontWeight: 700 }}>
            {tr("summary.keyPoints")}
          </h3>
        </div>
        <div className="flex flex-col gap-2.5">
          {summary.keyPoints.map((point, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 + i * 0.06 }}
              className="flex items-start gap-3"
            >
              <div className="mt-0.5 w-5 h-5 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                <CheckCircle2 size={12} className="text-indigo-400" />
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{point}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Must Remember */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl p-5 overflow-hidden relative"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        {/* Decoration */}
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
        <div className="absolute -bottom-8 -left-4 w-20 h-20 rounded-full bg-white/5" />

        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Star size={14} className="text-yellow-300" fill="currentColor" />
            </div>
            <h3 className="text-white" style={{ fontSize: "0.92rem", fontWeight: 700 }}>
              {tr("summary.mustRemember")}
            </h3>
            <span className="ml-auto text-xs bg-yellow-400/20 text-yellow-200 px-2 py-0.5 rounded-full" style={{ fontWeight: 600 }}>
              Quick Revision
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {summary.mustRemember.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07 }}
                className="flex items-start gap-3 bg-white/10 rounded-2xl px-3.5 py-3"
              >
                <span className="text-yellow-300 shrink-0 mt-0.5" style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-white text-sm leading-relaxed">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
