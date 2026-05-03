import { useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  FileText,
  ImageIcon,
  Type,
  Clock,
  ChevronRight,
  Trophy,
  BookOpen,
  Search,
  Sparkles,
  Mic,
  Lock,
} from "lucide-react";
import { useState } from "react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { useSubscription } from "../context/SubscriptionContext";
import { StudySession } from "../data/mockData";

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? "bg-emerald-100 text-emerald-600" :
    score >= 60 ? "bg-amber-100 text-amber-600" :
    "bg-red-100 text-red-500";
  return (
    <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${color}`} style={{ fontWeight: 600 }}>
      <Trophy size={10} />
      {score}%
    </span>
  );
}

function SourceIcon({ type }: { type: StudySession["sourceType"] }) {
  const icons = {
    pdf: FileText,
    image: ImageIcon,
    text: Type,
    voice: Mic,
  };
  const Icon = icons[type];
  return (
    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
      <Icon size={17} className="text-violet-500" />
    </div>
  );
}

const TAG_COLORS: Record<string, string> = {
  Biology: "bg-emerald-100 text-emerald-600",
  History: "bg-amber-100 text-amber-600",
  Math: "bg-indigo-100 text-indigo-600",
  "Exam Prep": "bg-pink-100 text-pink-600",
  Summary: "bg-violet-100 text-violet-600",
  Flashcards: "bg-blue-100 text-blue-600",
  Quiz: "bg-orange-100 text-orange-600",
  "تاریخ": "bg-rose-100 text-rose-600",
  "آزمون": "bg-orange-100 text-orange-600",
  "ریاضی": "bg-indigo-100 text-indigo-600",
  "کارت فلش": "bg-blue-100 text-blue-600",
  "ادبیات": "bg-pink-100 text-pink-600",
  "خلاصه": "bg-violet-100 text-violet-600",
  "فیزیک": "bg-cyan-100 text-cyan-600",
};

export function HistoryPage() {
  const { studyHistory } = useStudy();
  const { t: tr } = useLanguage();
  const { isPro, freeHistoryLimit, showPaywall } = useSubscription();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const allHistory = isPro ? studyHistory : studyHistory.slice(0, freeHistoryLimit);
  const isHistoryTruncated = !isPro && studyHistory.length > freeHistoryLimit;

  const filtered = allHistory.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const totalSessions = allHistory.length;
  const totalCards = allHistory.reduce((a, s) => a + s.cardCount, 0);
  const avgScore =
    allHistory.filter((s) => s.quizScore !== undefined).length > 0
      ? Math.round(
          allHistory.filter((s) => s.quizScore !== undefined).reduce((a, s) => a + (s.quizScore ?? 0), 0) /
            allHistory.filter((s) => s.quizScore !== undefined).length
        )
      : null;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div
        className="pt-14 pb-8 px-5 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 -left-4 w-24 h-24 rounded-full bg-white/5" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-white/70" />
            <span className="text-white/70 text-sm">{tr("history.title")}</span>
          </div>
          <h1 className="text-white mb-4" style={{ fontWeight: 800, fontSize: "1.5rem" }}>
            {tr("history.yourProgress")}
          </h1>

          {/* Stats */}
          <div className="flex gap-3">
            {[
              { labelKey: "sessions", value: totalSessions, icon: BookOpen },
              { labelKey: "flashcards", value: totalCards, icon: Sparkles },
              ...(avgScore !== null ? [{ labelKey: "avgScore", value: `${avgScore}%`, icon: Trophy }] : []),
            ].map((stat) => (
              <div key={stat.labelKey} className="flex flex-col items-center bg-white/15 rounded-2xl px-3.5 py-2.5">
                <span className="text-white text-sm" style={{ fontWeight: 800 }}>{stat.value}</span>
                <span className="text-white/60 text-xs">{tr(`history.${stat.labelKey}`)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* Search */}
        <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-sm shadow-violet-50 mb-4">
          <Search size={16} className="text-gray-300 shrink-0" />
          <input
            type="text"
            placeholder={tr("history.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-300 text-sm"
          />
        </div>

        {/* Session list */}
        <div className="flex flex-col gap-3">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mb-3">
                <Search size={22} className="text-violet-300" />
              </div>
              <p className="text-gray-500 text-sm" style={{ fontWeight: 600 }}>{tr("history.noSessions")}</p>
              <p className="text-gray-400 text-xs mt-1">{tr("history.tryDifferent")}</p>
            </div>
          ) : (
            filtered.map((session, i) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                onClick={() => navigate("/results")}
                className="bg-white rounded-2xl p-4 shadow-sm shadow-violet-50 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <div className="flex items-start gap-3">
                  <SourceIcon type={session.sourceType} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-gray-800 text-sm truncate" style={{ fontWeight: 700 }}>
                        {session.title}
                      </p>
                      {session.quizScore !== undefined && <ScoreBadge score={session.quizScore} />}
                    </div>
                    <p className="text-gray-400 text-xs mb-2.5 flex items-center gap-1.5">
                      <Clock size={10} />
                      {session.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      <span className="text-gray-200">·</span>
                      {session.cardCount} {tr("history.flashcards")}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {session.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-xs px-2 py-0.5 rounded-full ${TAG_COLORS[tag] ?? "bg-gray-100 text-gray-500"}`}
                          style={{ fontWeight: 500 }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-gray-200 shrink-0 mt-1" />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {isHistoryTruncated && (
          <button
            onClick={() => showPaywall("history")}
            className="flex w-100 items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 text-violet-600 active:scale-[0.97] transition-transform mt-2"
          >
            <Lock size={15} />
            <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>
              {tr("sub.paywall.historyTitle")} ({freeHistoryLimit}/{studyHistory.length})
            </span>
          </button>
        )}
      </div>
    </div>
  );
}