import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload,
  FileText,
  ImageIcon,
  Type,
  Zap,
  BookOpen,
  BrainCircuit,
  ChevronRight,
  ChevronDown,
  Check,
  Sparkles,
  Clock,
  FileScan,
  Mic,
  Play,
  Pause,
  Trash2,
} from "lucide-react";
import { useStudy } from "../context/StudyContext";
import { useLanguage } from "../context/LanguageContext";
import { useSubscription } from "../context/SubscriptionContext";
import { LanguageSwitch } from "./LanguageSwitch";

const SAMPLE_TEXTS = [
  "placeholder",
  "sampleText",
];

export function HomePage() {
  const {
    startProcessing,
    isProcessing,
    inputType,
    setInputType,
    studyHistory,
    freeModels,
    selectedModel,
    setSelectedModel,
  } = useStudy();
  const { t: tr, dir } = useLanguage();
  const { canUpload, canUseVoice, consumeUpload, consumeVoice, remainingUploads, remainingVoice, isPro, showPaywall } = useSubscription();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const tabs = [
    { id: "text" as const, label: "text", icon: Type },
    { id: "image" as const, label: "image", icon: ImageIcon },
    { id: "pdf" as const, label: "pdf", icon: FileScan },
    { id: "voice" as const, label: "voice", icon: Mic },
  ];

  const handleAnalyze = () => {
    const content = fileName || text;
    if (!content.trim() && !fileName) return;
    if (!canUpload) {
      showPaywall("upload");
      return;
    }
    consumeUpload();
    startProcessing(content, selectedModel);
    navigate("/results");
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    if (file.type.startsWith('audio/')) {
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
    }
  };

  const startRecording = async () => {
    if (!canUseVoice) {
      showPaywall("voice");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setFileName(`Recording_${new Date().toISOString().slice(0, 10)}.wav`);
        setAudioDuration(0);
        consumeVoice();
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

      recordingTimerRef.current = setInterval(() => {
        setAudioDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setPlaybackProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const progress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setPlaybackProgress(progress);
    }
  };

  const deleteAudio = () => {
    setAudioUrl(null);
    setFileName(null);
    setIsPlaying(false);
    setPlaybackProgress(0);
    setAudioDuration(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const canAnalyze = inputType === "text"
    ? text.trim().length > 10
    : !!fileName || !!audioUrl;

  const recentTwo = studyHistory.slice(0, 2);

  const FEATURES = [
    { icon: FileText, label: "summary", color: "bg-violet-100 text-violet-600", desc: "summaryDesc" },
    { icon: BrainCircuit, label: "explain", color: "bg-indigo-100 text-indigo-600", desc: "explainDesc" },
    { icon: BookOpen, label: "flashcards", color: "bg-pink-100 text-pink-600", desc: "flashcardsDesc" },
    { icon: Zap, label: "quiz", color: "bg-amber-100 text-amber-600", desc: "quizDesc" },
  ];

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div
        className="relative pt-14 pb-8 px-5 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 -left-8 w-40 h-40 rounded-full bg-white/5" />

        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <span className="text-white/80 text-sm tracking-wide">{tr("app.title")}</span>
            </div>
            <LanguageSwitch />
          </div>
          <h1 className="text-white mb-1" style={{ fontSize: "1.7rem", fontWeight: 700, lineHeight: 1.2 }}>
            {tr("app.subtitle").split(" ")[0]} {tr("app.subtitle").split(" ")[1]}
            <br />
            <span className="text-yellow-300">{tr("app.subtitle").split(" ").slice(2).join(" ")}</span> ✨
          </h1>
          <p className="text-white/70 mt-3 text-sm leading-relaxed">
            {tr("app.description")}
          </p>
        </div>
      </div>

      <div className="px-4 -mt-4">
        {/* Upload Card */}
        <div className="bg-white rounded-3xl shadow-lg shadow-violet-100 p-5 mb-4">
          {/* Input type tabs */}
          <div className="flex gap-2 mb-4 bg-gray-50 rounded-2xl p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { setInputType(id); setFileName(null); setText(""); setAudioUrl(null); setIsPlaying(false); setPlaybackProgress(0); setAudioDuration(0); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl transition-all ${
                  inputType === id
                    ? "bg-white shadow-sm text-violet-600"
                    : "text-gray-400"
                }`}
                style={{ fontWeight: inputType === id ? 600 : 400, fontSize: "0.82rem" }}
              >
                <Icon size={13} />
                {tr(`home.tabs.${label}`)}
              </button>
            ))}
          </div>

          {/* Model selector */}
          <div className="mb-4">
            <label className="text-gray-500 text-xs mb-2 block" style={{ fontWeight: 600 }}>
              {tr("home.model.label")}
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelMenuOpen((open) => !open)}
                disabled={isProcessing}
                className="w-full bg-violet-50/80 border border-violet-100 rounded-2xl p-3 flex items-center gap-3 text-left outline-none focus:ring-2 focus:ring-violet-200 disabled:opacity-60"
                aria-label={tr("home.model.label")}
              >
                <span className="w-9 h-9 rounded-xl bg-white shadow-sm shadow-violet-100 flex items-center justify-center shrink-0">
                  <BrainCircuit size={17} className="text-violet-600" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-gray-800 text-sm truncate" style={{ fontWeight: 700 }}>
                    {freeModels.find((model) => model.id === selectedModel)?.name}
                  </span>
                  {/* <span className="block text-gray-400 text-xs truncate mt-0.5">
                    {freeModels.find((model) => model.id === selectedModel)?.description || tr("home.model.hint")}
                  </span> */}
                </span>
                <ChevronDown
                  size={17}
                  className={`text-violet-400 transition-transform ${modelMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {modelMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute z-20 mt-2 w-full rounded-2xl border border-violet-100 bg-white shadow-xl shadow-violet-100 overflow-hidden"
                  >
                    {freeModels.map((model) => {
                      const active = model.id === selectedModel;

                      return (
                        <button
                          key={model.id}
                          type="button"
                          onClick={() => {
                            setSelectedModel(model.id);
                            setModelMenuOpen(false);
                          }}
                          className={`w-full p-3 flex items-start gap-3 text-left transition-colors ${
                            active ? "bg-violet-50" : "hover:bg-gray-50"
                          }`}
                        >
                          <span className={`mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-400"
                          }`}>
                            {active ? <Check size={15} /> : <BrainCircuit size={15} />}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-gray-800 text-sm" style={{ fontWeight: 700 }}>
                              {model.name}
                            </span>
                            <span className="block text-gray-400 text-xs leading-snug mt-0.5">
                              {model.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Input area */}
          <AnimatePresence mode="wait">
            {inputType === "text" ? (
              <motion.div
                key="text"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={tr(`home.input.${SAMPLE_TEXTS[0]}`)}
                  rows={5}
                  className="w-full resize-none rounded-2xl bg-gray-50 border border-gray-100 p-4 text-gray-700 placeholder-gray-300 focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 transition-all text-sm"
                />
                <div className="flex justify-between mt-1 px-1">
                  <span className="text-xs text-gray-300">{tr("home.input.minChars")}</span>
                  <span className={`text-xs ${text.length > 10 ? "text-violet-400" : "text-gray-300"}`}>
                    {text.length} {tr("home.input.chars")}
                  </span>
                </div>
              </motion.div>
            ) : inputType === "voice" ? (
              <motion.div
                key="voice"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-3"
              >
                {/* Recording area */}
                {!audioUrl && !fileName ? (
                  <div className="flex flex-col items-center gap-4 py-4">
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all active:scale-95 ${
                        isRecording
                          ? "bg-red-500 shadow-lg shadow-red-200"
                          : "bg-violet-100 hover:bg-violet-200 shadow-lg shadow-violet-100"
                      }`}
                    >
                      {isRecording && (
                        <>
                          <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-30" />
                          <div className="absolute inset-2 rounded-full bg-red-500/50 animate-pulse" />
                        </>
                      )}
                      <Mic
                        size={28}
                        className={isRecording ? "text-white" : "text-violet-600"}
                      />
                    </button>
                    <div className="text-center">
                      <p className={`text-sm ${isRecording ? "text-red-500" : "text-gray-500"}`} style={{ fontWeight: 600 }}>
                        {isRecording ? tr("home.voice.recording") : tr("home.voice.tapToRecord")}
                      </p>
                      {isRecording && (
                        <p className="text-red-400 text-lg mt-1" style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                          {formatTime(audioDuration)}
                        </p>
                      )}
                    </div>

                    {/* Or upload audio */}
                    <div className="w-full border-t border-gray-100 pt-3 mt-1">
                      <p className="text-gray-400 text-xs text-center mb-3">{tr("home.voice.orUpload")}</p>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOver(false);
                          const file = e.dataTransfer.files[0];
                          if (file && file.type.startsWith("audio/")) handleFile(file);
                        }}
                        className={`rounded-2xl border-2 border-dashed p-4 flex flex-col items-center justify-center cursor-pointer transition-all ${
                          dragOver
                            ? "border-violet-400 bg-violet-50"
                            : "border-gray-200 bg-gray-50 hover:border-violet-300 hover:bg-violet-50/50"
                        }`}
                      >
                        <Upload size={18} className="text-violet-400 mb-1.5" />
                        <p className="text-xs text-gray-500" style={{ fontWeight: 500 }}>{tr("home.voice.dropAudio")}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{tr("home.voice.tapToBrowseAudio")}</p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          accept="audio/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFile(file);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Audio ready state */
                  <div className="flex flex-col items-center gap-3 py-3">
                    <div className="w-full bg-green-50 border border-green-200 rounded-2xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                          <Mic size={18} className="text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-green-700 text-sm truncate" style={{ fontWeight: 600 }}>{fileName}</p>
                          <p className="text-green-500 text-xs mt-0.5">{tr("home.input.ready")}</p>
                        </div>
                        <button
                          onClick={deleteAudio}
                          className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                        >
                          <Trash2 size={14} className="text-red-400" />
                        </button>
                      </div>

                      {/* Playback bar */}
                      {audioUrl && (
                        <div className="mt-3 flex items-center gap-2.5">
                          <button
                            onClick={togglePlayback}
                            className="w-8 h-8 rounded-lg bg-green-200 flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                          >
                            {isPlaying ? <Pause size={14} className="text-green-700" /> : <Play size={14} className="text-green-700 ml-0.5" />}
                          </button>
                          <div className="flex-1 h-1.5 bg-green-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full transition-all"
                              style={{ width: `${playbackProgress}%` }}
                            />
                          </div>
                          <audio
                            ref={audioRef}
                            src={audioUrl}
                            onEnded={handleAudioEnded}
                            onTimeUpdate={handleTimeUpdate}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="file"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file) handleFile(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    dragOver
                      ? "border-violet-400 bg-violet-50"
                      : fileName
                      ? "border-green-300 bg-green-50"
                      : "border-gray-200 bg-gray-50 hover:border-violet-300 hover:bg-violet-50/50"
                  }`}
                >
                  {fileName ? (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center mb-3">
                        <FileText size={22} className="text-green-600" />
                      </div>
                      <p className="text-sm text-green-700 text-center" style={{ fontWeight: 600 }}>{fileName}</p>
                      <p className="text-xs text-green-500 mt-1">{tr("home.input.ready")}</p>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-violet-100 flex items-center justify-center mb-3">
                        <Upload size={22} className="text-violet-500" />
                      </div>
                      <p className="text-sm text-gray-600 text-center" style={{ fontWeight: 500 }}>
                        {inputType === "pdf" ? tr("home.input.dropFile", { type: "PDF" }) : tr("home.input.dropFile", { type: tr("home.tabs.image") })}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{tr("home.input.tapToBrowse")}</p>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept={inputType === "pdf" ? ".pdf" : "image/*"}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFile(file);
                    }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!isPro && (
            <div className="flex items-center justify-between mt-3 px-1">
              <span className="text-xs text-gray-400">
                {tr("sub.usage.uploadsRemaining", { remaining: remainingUploads })} {tr("sub.usage.thisMonth")}
              </span>
              {inputType === "voice" && (
                <span className="text-xs text-gray-400">
                  {tr("sub.usage.voiceRemaining", { remaining: remainingVoice })} {tr("sub.usage.thisMonth")}
                </span>
              )}
            </div>
          )}

          {/* Analyze button */}
          <motion.button
            onClick={handleAnalyze}
            disabled={!canAnalyze || isProcessing}
            whileTap={{ scale: 0.97 }}
            className={`mt-4 w-full py-4 rounded-2xl flex items-center justify-center gap-2 transition-all ${
              canAnalyze
                ? "text-white shadow-lg shadow-violet-200"
                : "bg-gray-100 text-gray-300 cursor-not-allowed"
            }`}
            style={
              canAnalyze
                ? { background: "linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)" }
                : {}
            }
          >
            <Sparkles size={17} />
            <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{tr("home.analyze")}</span>
          </motion.button>
        </div>

        {/* Feature grid */}
        <div className="mb-4">
          <h2 className="text-gray-800 mb-3 px-1" style={{ fontSize: "1rem", fontWeight: 700 }}>
            {tr("home.features.title")}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, label, color, desc }) => (
              <div key={label} className="bg-white rounded-2xl p-4 shadow-sm shadow-violet-50">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${color}`}>
                  <Icon size={17} />
                </div>
                <p className="text-gray-800 text-sm" style={{ fontWeight: 600 }}>{tr(`home.features.${label}`)}</p>
                <p className="text-gray-400 text-xs mt-0.5">{tr(`home.features.${desc}`)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent sessions */}
        {recentTwo.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-gray-800" style={{ fontSize: "1rem", fontWeight: 700 }}>{tr("home.recent.title")}</h2>
              <button
                onClick={() => navigate("/history")}
                className="flex items-center gap-0.5 text-violet-500 text-xs"
                style={{ fontWeight: 500 }}
              >
                {tr("home.recent.seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {recentTwo.map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm shadow-violet-50 cursor-pointer active:scale-[0.98] transition-transform"
                  onClick={() => navigate("/results")}
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
                    {session.sourceType === "pdf" ? (
                      <FileText size={18} className="text-violet-500" />
                    ) : session.sourceType === "image" ? (
                      <ImageIcon size={18} className="text-violet-500" />
                    ) : session.sourceType === "voice" ? (
                      <Mic size={18} className="text-violet-500" />
                    ) : (
                      <Type size={18} className="text-violet-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 text-sm truncate" style={{ fontWeight: 600 }}>{session.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
                      <Clock size={10} />
                      {session.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      {session.quizScore !== undefined && (
                        <span className="mr-1 text-violet-400">· {session.quizScore}% {tr("home.quizScore")}</span>
                      )}
                    </p>
                  </div>
                  <ChevronRight size={15} className="text-gray-300 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
