import React, { createContext, useContext, useState, useCallback } from "react";
import { MOCK_SESSION, MOCK_HISTORY, StudySession } from "../data/mockData";
import { useLanguage } from "./LanguageContext";

type InputType = "text" | "image" | "pdf" | "voice";

export interface FreeModel {
  id: string;
  name: string;
  description: string;
}

interface StudyContextType {
  isProcessing: boolean;
  hasResults: boolean;
  processingProgress: number;
  processingStep: string;
  currentSession: typeof MOCK_SESSION | null;
  studyHistory: StudySession[];
  inputType: InputType;
  setInputType: (t: InputType) => void;
  freeModels: FreeModel[];
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  startProcessing: (input: string, model?: string) => void;
  clearResults: () => void;
  aiError: string | null;
}

const StudyContext = createContext<StudyContextType | null>(null);

const API_BASE = 'http://localhost:3000';

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { t: tr } = useLanguage();
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState("");
  const [currentSession, setCurrentSession] = useState<typeof MOCK_SESSION | null>(null);
  const [studyHistory] = useState<StudySession[]>(MOCK_HISTORY);
  const [inputType, setInputType] = useState<InputType>("text");
  const [freeModels] = useState<FreeModel[]>([
    {
      id: "study-lite",
      name: "Study Lite",
      description: "Fast free model for summaries and quick study tools.",
    },
    {
      id: "reasoning-mini",
      name: "Reasoning Mini",
      description: "Free model for clearer explanations and exam questions.",
    },
    {
      id: "persian-lite",
      name: "Persian Lite",
      description: "Free model tuned for Persian study material.",
    },
  ]);
  const [selectedModel, setSelectedModel] = useState("study-lite");
  const [aiError, setAiError] = useState<string | null>(null);

  const generateSummary = async (text: string, model: string) => {
    const res = await fetch(`${API_BASE}/api/generate/summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ text, model })
    });
    if (!res.ok) throw new Error('Summary generation failed');
    return res.json();
  };

  const generateExplain = async (text: string, level: string, model: string) => {
    const res = await fetch(`${API_BASE}/api/generate/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ text, level, model })
    });
    if (!res.ok) throw new Error('Explanation generation failed');
    return res.json();
  };

  const generateFlashcards = async (text: string, count: number, model: string) => {
    const res = await fetch(`${API_BASE}/api/generate/flashcards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ text, count, model })
    });
    if (!res.ok) throw new Error('Flashcards generation failed');
    return res.json();
  };

  const generateQuiz = async (text: string, mcqCount: number, tfCount: number, model: string) => {
    const res = await fetch(`${API_BASE}/api/generate/quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ text, mcqCount, tfCount, model })
    });
    if (!res.ok) throw new Error('Quiz generation failed');
    return res.json();
  };

  const extractTitle = (text: string) => {
    const firstLine = text.split('\n')[0].trim();
    return firstLine.length > 50 ? firstLine.substring(0, 50) + '...' : firstLine;
  };

  const startProcessing = useCallback(async (input: string, model = selectedModel) => {
    setIsProcessing(true);
    setHasResults(false);
    setProcessingProgress(0);
    setAiError(null);

    try {
      setProcessingStep(tr("processing.step1"));
      setProcessingProgress(20);
      const summaryData = await generateSummary(input, model);
      
      setProcessingStep(tr("processing.step2"));
      setProcessingProgress(40);
      const [eli12Data, normalData, advancedData] = await Promise.all([
        generateExplain(input, 'eli12', model),
        generateExplain(input, 'normal', model),
        generateExplain(input, 'advanced', model)
      ]);
      
      setProcessingStep(tr("processing.step4"));
      setProcessingProgress(60);
      const flashcardData = await generateFlashcards(input, 10, model);
      
      setProcessingStep(tr("processing.step5"));
      setProcessingProgress(80);
      const quizData = await generateQuiz(input, 5, 3, model);
      
      setProcessingStep(tr("processing.step6"));
      setProcessingProgress(95);
      
      const session = {
        title: extractTitle(input),
        source: input.substring(0, 30) + '...',
        summary: summaryData,
        explanations: {
          eli12: eli12Data.explanation,
          normal: normalData.explanation,
          advanced: advancedData.explanation
        },
        flashcards: flashcardData.flashcards,
        quiz: quizData.quiz
      };
      
      setProcessingProgress(100);
      setProcessingStep(tr("processing.done"));
      
      setTimeout(() => {
        setIsProcessing(false);
        setHasResults(true);
        setCurrentSession(session);
      }, 400);
      
    } catch (error: any) {
      console.error('AI processing failed:', error);
      setAiError(error.message || 'AI processing failed');
      setIsProcessing(false);
    }
  }, [selectedModel, tr]);

  const clearResults = useCallback(() => {
    setHasResults(false);
    setCurrentSession(null);
    setProcessingProgress(0);
    setProcessingStep("");
  }, []);

  return (
    <StudyContext.Provider
      value={{
        isProcessing,
        hasResults,
        processingProgress,
        processingStep,
        currentSession,
        studyHistory,
        inputType,
        setInputType,
        freeModels,
        selectedModel,
        setSelectedModel,
        startProcessing,
        clearResults,
        aiError,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be inside StudyProvider");
  return ctx;
}
