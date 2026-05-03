import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

type Plan = "free" | "pro";
type BillingCycle = "monthly" | "annual";

interface SubscriptionState {
  plan: Plan;
  uploadsThisMonth: number;
  voiceUsedThisMonth: number;
  lastResetDate: string;
  billingCycle: BillingCycle;
}

const STORAGE_KEY = "ai_study_sub_state";

const FREE_LIMITS = {
  uploadsPerMonth: 3,
  voicePerMonth: 1,
  flashcardsPerUpload: 5,
  quizMcqLimit: 5,
  historySessions: 10,
} as const;

const defaultState: SubscriptionState = {
  plan: "free",
  uploadsThisMonth: 0,
  voiceUsedThisMonth: 0,
  lastResetDate: new Date().toISOString().slice(0, 10),
  billingCycle: "monthly",
};

function loadState(): SubscriptionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SubscriptionState;
      return { ...defaultState, ...parsed };
    }
  } catch {}
  return { ...defaultState };
}

function saveState(state: SubscriptionState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function needsReset(lastResetDate: string): boolean {
  const last = new Date(lastResetDate);
  const now = new Date();
  return (
    now.getFullYear() > last.getFullYear() ||
    (now.getFullYear() === last.getFullYear() && now.getMonth() > last.getMonth())
  );
}

interface SubscriptionContextType {
  plan: Plan;
  isPro: boolean;
  uploadsThisMonth: number;
  voiceUsedThisMonth: number;
  billingCycle: BillingCycle;
  remainingUploads: number;
  remainingVoice: number;
  canUpload: boolean;
  canUseVoice: boolean;
  freeFlashcardLimit: number;
  freeQuizMcqLimit: number;
  freeHistoryLimit: number;
  consumeUpload: () => void;
  consumeVoice: () => void;
  upgradeToPro: (cycle: BillingCycle) => void;
  downgradeToFree: () => void;
  paywallType: PaywallType | null;
  showPaywall: (type: PaywallType) => void;
  hidePaywall: () => void;
}

export type PaywallType =
  | "upload"
  | "voice"
  | "advanced"
  | "flashcards"
  | "quizTf"
  | "quizLimit"
  | "history";

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SubscriptionState>(loadState);
  const [paywallType, setPaywallType] = useState<PaywallType | null>(null);

  useEffect(() => {
    if (needsReset(state.lastResetDate)) {
      setState((prev) => {
        const next = {
          ...prev,
          uploadsThisMonth: 0,
          voiceUsedThisMonth: 0,
          lastResetDate: new Date().toISOString().slice(0, 10),
        };
        saveState(next);
        return next;
      });
    }
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const isPro = state.plan === "pro";

  const remainingUploads = isPro
    ? Infinity
    : Math.max(0, FREE_LIMITS.uploadsPerMonth - state.uploadsThisMonth);

  const remainingVoice = isPro
    ? Infinity
    : Math.max(0, FREE_LIMITS.voicePerMonth - state.voiceUsedThisMonth);

  const canUpload = isPro || state.uploadsThisMonth < FREE_LIMITS.uploadsPerMonth;
  const canUseVoice = isPro || state.voiceUsedThisMonth < FREE_LIMITS.voicePerMonth;

  const consumeUpload = useCallback(() => {
    setState((prev) => ({
      ...prev,
      uploadsThisMonth: prev.uploadsThisMonth + 1,
    }));
  }, []);

  const consumeVoice = useCallback(() => {
    setState((prev) => ({
      ...prev,
      voiceUsedThisMonth: prev.voiceUsedThisMonth + 1,
    }));
  }, []);

  const upgradeToPro = useCallback((cycle: BillingCycle) => {
    setState((prev) => ({
      ...prev,
      plan: "pro",
      billingCycle: cycle,
    }));
    setPaywallType(null);
  }, []);

  const downgradeToFree = useCallback(() => {
    setState((prev) => ({
      ...prev,
      plan: "free",
      billingCycle: "monthly",
    }));
  }, []);

  const showPaywall = useCallback((type: PaywallType) => {
    setPaywallType(type);
  }, []);

  const hidePaywall = useCallback(() => {
    setPaywallType(null);
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        plan: state.plan,
        isPro,
        uploadsThisMonth: state.uploadsThisMonth,
        voiceUsedThisMonth: state.voiceUsedThisMonth,
        billingCycle: state.billingCycle,
        remainingUploads,
        remainingVoice,
        canUpload,
        canUseVoice,
        freeFlashcardLimit: FREE_LIMITS.flashcardsPerUpload,
        freeQuizMcqLimit: FREE_LIMITS.quizMcqLimit,
        freeHistoryLimit: FREE_LIMITS.historySessions,
        consumeUpload,
        consumeVoice,
        upgradeToPro,
        downgradeToFree,
        paywallType,
        showPaywall,
        hidePaywall,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscription must be inside SubscriptionProvider");
  return ctx;
}
