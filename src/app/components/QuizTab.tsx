import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, XCircle, Trophy, RotateCcw, ChevronRight, Zap, Lock } from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { useSubscription } from "../context/SubscriptionContext";
import { QuizQuestion } from "../data/mockData";

type UserAnswers = Record<string, string | boolean>;

export function QuizTab() {
  const { currentSession } = useStudy();
  const { t: tr } = useLanguage();
  const { isPro, freeQuizMcqLimit, showPaywall } = useSubscription();
  const [step, setStep] = useState<"start" | "quiz" | "results">("start");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [showFeedback, setShowFeedback] = useState(false);

  if (!currentSession) return null;
  const allQuestions = currentSession.quiz as QuizQuestion[];

  const mcqQuestions = allQuestions.filter((q) => q.type === "mcq");
  const tfQuestions = allQuestions.filter((q) => q.type === "truefalse");

  let questions: QuizQuestion[];
  if (isPro) {
    questions = allQuestions;
  } else {
    questions = mcqQuestions.slice(0, freeQuizMcqLimit);
  }
  const total = questions.length;
  const question = questions[currentQ];

  const handleAnswer = (answer: string | boolean) => {
    if (showFeedback) return;
    setAnswers((prev) => ({ ...prev, [question.id]: answer }));
    setShowFeedback(true);
  };

  const handleNext = () => {
    setShowFeedback(false);
    if (currentQ < total - 1) {
      setCurrentQ((i) => i + 1);
    } else {
      setStep("results");
    }
  };

  const getScore = () => {
    let correct = 0;
    questions.forEach((q) => {
      const userAnswer = answers[q.id];
      if (q.type === "truefalse") {
        if (userAnswer === q.correctAnswer) correct++;
      } else {
        if (userAnswer === q.correctAnswer) correct++;
      }
    });
    return correct;
  };

  const handleReset = () => {
    setStep("start");
    setCurrentQ(0);
    setAnswers({});
    setShowFeedback(false);
  };

  const userAnswer = answers[question?.id];
  const isCorrect = question ? (userAnswer === question.correctAnswer) : false;
  const progress = ((currentQ + (showFeedback ? 1 : 0)) / total) * 100;

  if (step === "start") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4"
      >
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
        >
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-6 w-28 h-28 rounded-full bg-white/5" />
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mb-4">
              <Zap size={30} className="text-yellow-300" />
            </div>
            <h3 className="text-white mb-2" style={{ fontWeight: 700, fontSize: "1.2rem" }}>
              {tr("quiz.startTitle")}
            </h3>
            <p className="text-white/70 text-sm leading-relaxed">
              {tr("quiz.startDesc", { total })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { labelKey: "questions", value: isPro ? allQuestions.length.toString() : questions.length.toString(), color: "text-violet-600", bg: "bg-violet-50" },
            { labelKey: "mcq", value: mcqQuestions.length.toString(), color: "text-indigo-600", bg: "bg-indigo-50" },
            { labelKey: "trueFalse", value: isPro ? tfQuestions.length.toString() : `${tfQuestions.length}`, color: isPro ? "text-pink-600" : "text-gray-400", bg: isPro ? "bg-pink-50" : "bg-gray-100" },
            { labelKey: "instantScore", value: "✓", color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map((stat) => (
            <div key={stat.labelKey} className={`rounded-2xl ${stat.bg} p-4 flex flex-col items-center relative`}>
              {!isPro && stat.labelKey === "trueFalse" && (
                <button onClick={() => showPaywall("quizTf")} className="absolute top-2 right-2">
                  <Lock size={11} className="text-gray-400" />
                </button>
              )}
              <span className={`text-xl ${stat.color}`} style={{ fontWeight: 700 }}>{stat.value}</span>
              <span className="text-gray-500 text-xs mt-0.5">{tr(`quiz.stats.${stat.labelKey}`)}</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => setStep("quiz")}
          className="py-4 rounded-2xl text-white flex items-center justify-center gap-2 shadow-lg shadow-violet-200 active:scale-[0.97] transition-transform"
          style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
        >
          <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{tr("quiz.startButton")}</span>
          <ChevronRight size={17} />
        </button>

        {!isPro && (mcqQuestions.length > freeQuizMcqLimit || tfQuestions.length > 0) && (
          <button
            onClick={() => showPaywall(tfQuestions.length > 0 ? "quizTf" : "quizLimit")}
            className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-dashed border-violet-300 bg-violet-50 text-violet-600 text-sm active:scale-[0.97] transition-transform"
          >
            <Lock size={13} />
            <span style={{ fontWeight: 600 }}>
              {tfQuestions.length > 0 ? tr("sub.paywall.quizTfTitle") : tr("sub.paywall.quizLimitTitle")}
            </span>
          </button>
        )}
      </motion.div>
    );
  }

  if (step === "results") {
    const score = getScore();
    const pct = Math.round((score / total) * 100);
    const grade = pct >= 90 ? tr("quiz.excellent") : pct >= 70 ? tr("quiz.greatWork") : pct >= 50 ? tr("quiz.goodEffort") : tr("quiz.keepStudying");

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col gap-4"
      >
        {/* Score card */}
        <div
          className="rounded-3xl p-6 flex flex-col items-center text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
        >
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-3 relative">
            <Trophy size={34} className="text-yellow-300" />
          </div>
          <p className="text-white/80 text-sm mb-1">{grade}</p>
          <div className="flex items-end gap-1 mb-1">
            <span className="text-white" style={{ fontSize: "3rem", fontWeight: 800, lineHeight: 1 }}>{pct}</span>
            <span className="text-white/70 mb-2" style={{ fontSize: "1.2rem" }}>%</span>
          </div>
          <p className="text-white/70 text-sm">{tr("quiz.score", { score, total })}</p>
        </div>

        {/* Per-question review */}
        <div className="flex flex-col gap-2.5">
          {questions.map((q, i) => {
            const ua = answers[q.id];
            const correct = ua === q.correctAnswer;
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className={`rounded-2xl p-4 border ${correct ? "bg-emerald-50 border-emerald-100" : "bg-red-50 border-red-100"}`}
              >
                <div className="flex items-start gap-3">
                  {correct ? (
                    <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-gray-700 text-sm mb-1" style={{ fontWeight: 600 }}>{q.question}</p>
                    {!correct && (
                      <p className="text-emerald-600 text-xs mb-1">
                        ✓ {typeof q.correctAnswer === "boolean" ? (q.correctAnswer ? tr("quiz.trueOption") : tr("quiz.falseOption")) : q.correctAnswer}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <button
          onClick={handleReset}
          className="py-3.5 rounded-2xl border border-violet-200 text-violet-600 flex items-center justify-center gap-2 bg-white active:scale-[0.97] transition-transform"
        >
          <RotateCcw size={15} />
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{tr("quiz.tryAgain")}</span>
        </button>
      </motion.div>
    );
  }

  // Quiz step
  return (
    <div className="flex flex-col gap-4">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-xs" style={{ fontWeight: 500 }}>
          {tr("quiz.questionOf", { current: currentQ + 1, total })}
        </span>
        <span
          className={`text-xs px-2.5 py-1 rounded-full ${
            question.type === "mcq" ? "bg-violet-100 text-violet-600" : "bg-amber-100 text-amber-600"
          }`}
          style={{ fontWeight: 600 }}
        >
          {question.type === "mcq" ? tr("quiz.multipleChoice") : tr("quiz.trueFalse")}
        </span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, #7C3AED, #4F46E5)" }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.22 }}
          className="bg-white rounded-3xl p-5 shadow-sm shadow-violet-50"
        >
          <p className="text-gray-800 text-base leading-relaxed" style={{ fontWeight: 600 }}>
            {question.question}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Answer options */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id + "-options"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-2.5"
        >
          {question.type === "mcq" ? (
            question.options!.map((opt, i) => {
              const isSelected = userAnswer === opt;
              const isRight = opt === question.correctAnswer;
              let btnClass =
                "w-full text-left px-4 py-3.5 rounded-2xl border transition-all text-sm flex items-center gap-3";
              let icon = null;

              if (showFeedback) {
                if (isRight) {
                  btnClass += " border-emerald-300 bg-emerald-50 text-emerald-700";
                  icon = <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />;
                } else if (isSelected && !isRight) {
                  btnClass += " border-red-300 bg-red-50 text-red-500";
                  icon = <XCircle size={16} className="text-red-400 shrink-0" />;
                } else {
                  btnClass += " border-gray-100 bg-gray-50 text-gray-400";
                }
              } else {
                btnClass += isSelected
                  ? " border-violet-400 bg-violet-50 text-violet-700"
                  : " border-gray-100 bg-white text-gray-700 hover:border-violet-200 active:scale-[0.98]";
              }

              return (
                <motion.button
                  key={opt}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className={btnClass}
                  onClick={() => handleAnswer(opt)}
                  disabled={showFeedback}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                      showFeedback && isRight
                        ? "bg-emerald-100 text-emerald-600"
                        : showFeedback && isSelected && !isRight
                        ? "bg-red-100 text-red-500"
                        : isSelected
                        ? "bg-violet-200 text-violet-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                    style={{ fontWeight: 700 }}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span style={{ fontWeight: 500 }}>{opt}</span>
                  {icon && <span className="ml-auto">{icon}</span>}
                </motion.button>
              );
            })
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {[true, false].map((val) => {
                const isSelected = userAnswer === val;
                const isRight = val === question.correctAnswer;
                let btnClass =
                  "flex-1 py-5 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all";
                if (showFeedback) {
                  if (isRight) btnClass += " border-emerald-400 bg-emerald-50";
                  else if (isSelected && !isRight) btnClass += " border-red-400 bg-red-50";
                  else btnClass += " border-gray-100 bg-gray-50";
                } else {
                  btnClass += isSelected
                    ? " border-violet-400 bg-violet-50"
                    : " border-gray-100 bg-white active:scale-95";
                }
                return (
                  <button key={String(val)} className={btnClass} onClick={() => handleAnswer(val)} disabled={showFeedback}>
                    <span style={{ fontSize: "1.8rem" }}>{val ? "✅" : "❌"}</span>
                    <span
                      className={`text-sm ${
                        showFeedback && isRight ? "text-emerald-700" : showFeedback && isSelected ? "text-red-500" : isSelected ? "text-violet-700" : "text-gray-600"
                      }`}
                      style={{ fontWeight: 700 }}
                    >
                      {val ? tr("quiz.trueOption") : tr("quiz.falseOption")}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Feedback banner */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`rounded-2xl p-4 ${isCorrect ? "bg-emerald-50 border border-emerald-100" : "bg-red-50 border border-red-100"}`}
          >
            <div className="flex items-start gap-2.5">
              {isCorrect ? (
                <CheckCircle2 size={17} className="text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={17} className="text-red-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm mb-0.5 ${isCorrect ? "text-emerald-700" : "text-red-600"}`} style={{ fontWeight: 700 }}>
                  {isCorrect ? tr("quiz.correct") : tr("quiz.incorrect")}
                </p>
                <p className="text-gray-500 text-xs leading-relaxed">{question.explanation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next button */}
      <AnimatePresence>
        {showFeedback && (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleNext}
            className="py-4 rounded-2xl text-white flex items-center justify-center gap-2 shadow-md shadow-violet-200 active:scale-[0.97] transition-transform"
            style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
          >
            <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>
              {currentQ < total - 1 ? tr("quiz.nextQuestion") : tr("quiz.seeResults")}
            </span>
            <ChevronRight size={17} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}