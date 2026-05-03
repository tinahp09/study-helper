# Subscription System Design

## Overview

A two-tier subscription system (Free + Pro) for AI Study Helper, targeting the Iranian student market. The system gates features and usage volume to incentivize upgrades while giving free users enough value to build a habit.

## Subscription Tiers

### Free Tier
- **Uploads/month**: 3
- **Summary**: Full (short + key points + must-remember)
- **Explain modes**: Normal + ELI12 only
- **Flashcards**: 5 per upload
- **Quiz**: MCQ only, max 5 questions
- **History**: Last 10 sessions
- **Voice input**: 1 per month
- **Price**: Free

### Pro Tier
- **Uploads/month**: Unlimited
- **Summary**: Full
- **Explain modes**: All 3 levels (Normal + ELI12 + Advanced)
- **Flashcards**: Unlimited per upload
- **Quiz**: MCQ + True/False, unlimited questions
- **History**: Unlimited sessions
- **Voice input**: Unlimited
- **Price**: 169,000 Toman/month or 1,590,000 Toman/year (~22% discount, 2.5 months free)
- **Payment**: Zarinpal gateway

## Architecture

### New Context: SubscriptionContext
- Stores current plan (free/pro), usage counters, billing date
- Provides helper functions: `canUpload()`, `canUseVoice()`, `getRemainingUploads()`, `isFeatureAvailable(feature)`
- Wraps the app alongside existing StudyContext and LanguageContext

### Usage Tracking (Frontend State)
- `uploadsThisMonth`: number (resets on billing date)
- `voiceUsedThisMonth`: number (resets on billing date)
- `lastResetDate`: timestamp
- Persisted to localStorage so it survives page reloads

### Feature Gates
Feature gates are checked before actions. When a gate blocks the user, a paywall modal appears.

| Feature | Free Limit | Gate Location |
|---|---|---|
| Upload | 3/month | `handleAnalyze()` in HomePage |
| Voice | 1/month | `startRecording()` in HomePage |
| Advanced Explain | Locked | ExplainTab — grayed out with lock icon |
| Flashcards > 5 | Truncated | FlashcardsTab — shows "X of Y" with upgrade CTA |
| Quiz T/F | Locked | QuizTab — locked badge on T/F questions |
| History > 10 | Truncated | HistoryPage — only shows last 10 |

### Components to Add

1. **PaywallModal** — Full-screen modal with plan comparison, pricing, and CTA button
2. **UpgradeBadge** — Small lock/crown icon shown on locked features
3. **UsageCounter** — Shows remaining uploads in header or near analyze button
4. **SubscriptionContext** — React context managing plan state and usage limits

### Components to Modify

1. **HomePage.tsx** — Add upload/voice limit checks before processing, show usage counter
2. **ExplainTab.tsx** — Lock "Advanced" level for free users
3. **FlashcardsTab.tsx** — Truncate cards at 5, show upgrade CTA
4. **QuizTab.tsx** — Lock true/false questions, limit to 5 MCQ
5. **HistoryPage.tsx** — Limit visible sessions to 10 for free users
6. **BottomNav.tsx** — Add profile/settings icon for subscription management
7. **i18n/en.ts** and **i18n/fa.ts** — Add subscription-related translations

## User Flows

### Upload Flow (Free User)
1. User enters text/file
2. Taps "Analyze"
3. If uploadsThisMonth < 3 → proceed normally
4. If uploadsThisMonth >= 3 → show PaywallModal with "You've used all 3 uploads this month"

### Explain Flow (Free User)
1. User views results, taps Explain tab
2. "Normal" and "ELI12" tabs are active
3. "Advanced" tab shows lock icon, tapping it shows PaywallModal

### Flashcard Flow (Free User)
1. System generates N flashcards
2. Display min(N, 5) cards
3. Show "Showing 5 of N flashcards" banner with "Unlock All" button
4. Tapping "Unlock All" shows PaywallModal

### Quiz Flow (Free User)
1. System generates quiz with MCQ + T/F
2. Display first 5 MCQ questions only
3. T/F section shows locked badge
4. Tapping locked T/F shows PaywallModal

### Voice Flow (Free User)
1. User taps voice tab
2. If voiceUsedThisMonth < 1 → allow recording
3. After use, increment counter
4. If voiceUsedThisMonth >= 1 → show paywall on next voice attempt

### Upgrade Flow
1. User hits any paywall
2. PaywallModal shows with feature comparison table
3. User selects monthly or annual plan
4. Redirect to Zarinpal payment
5. On success → update SubscriptionContext, close modal
6. On failure → show error, stay on paywall

## PaywallModal Design

Following existing app design patterns (violet gradient, rounded cards, Lucide icons):

- Header: gradient purple background with crown/sparkle icon
- Current plan indicator
- Feature comparison (Free vs Pro checklist)
- Pricing toggle (Monthly / Annual with discount badge)
- CTA button: "Upgrade to Pro" with gradient background
- Close button

## Data Model

```typescript
interface SubscriptionState {
  plan: 'free' | 'pro';
  uploadsThisMonth: number;
  voiceUsedThisMonth: number;
  lastResetDate: string; // ISO date
  billingDate: string | null; // ISO date, null for free
  expiryDate: string | null; // ISO date, null for free
}

type Feature =
  | 'upload'
  | 'voice'
  | 'explain_advanced'
  | 'flashcards_unlimited'
  | 'quiz_truefalse'
  | 'quiz_unlimited'
  | 'history_unlimited';
```

## Translations Needed

All subscription UI text must be added to both `en.ts` and `fa.ts`:
- Plan names, feature labels
- Paywall modal copy (title, description, CTA)
- Usage counter text ("2 of 3 uploads remaining")
- Upgrade CTAs ("Unlock All", "Upgrade to Pro")
- Pricing display

## localStorage Keys

- `ai_study_sub_state` — Serialized SubscriptionState
- On app load, check `lastResetDate` and reset counters if a new month has started

## Notes
- This is frontend-only state management. No real backend auth for MVP.
- Pro status is stored in localStorage (can be spoofed, but acceptable for MVP).
- Real payment integration with Zarinpal will require a backend endpoint — for now, we simulate the payment flow with a success callback.
- The subscription page/modal should follow the same violet gradient + rounded card design language used throughout the app.
