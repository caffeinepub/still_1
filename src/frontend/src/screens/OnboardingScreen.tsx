import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FocusArea } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveCallerUserProfile } from "../hooks/useQueries";

const FOCUS_OPTIONS: { value: FocusArea; label: string; tagline: string }[] = [
  {
    value: FocusArea.confidence,
    label: "Confidence",
    tagline: "Believe in yourself",
  },
  {
    value: FocusArea.healing,
    label: "Healing",
    tagline: "Tend to yourself gently",
  },
  {
    value: FocusArea.career,
    label: "Career",
    tagline: "Move forward with purpose",
  },
  {
    value: FocusArea.calm,
    label: "Calm",
    tagline: "Find stillness in the day",
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({
  onComplete,
}: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [selectedFocus, setSelectedFocus] = useState<FocusArea | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const saveProfile = useSaveCallerUserProfile();

  async function handleComplete() {
    if (!selectedFocus || isSaving) return;
    setIsSaving(true);
    try {
      if (identity && actor) {
        await saveProfile.mutateAsync({
          focusArea: selectedFocus,
          onboardingCompleted: true,
        });
      } else {
        localStorage.setItem("still_focus_area", selectedFocus);
        localStorage.setItem("still_onboarding_completed", "true");
      }
    } catch {
      localStorage.setItem("still_focus_area", selectedFocus ?? FocusArea.calm);
      localStorage.setItem("still_onboarding_completed", "true");
    } finally {
      setIsSaving(false);
      onComplete();
    }
  }

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center px-8"
      style={{ minHeight: "100dvh" }}
    >
      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <h1 className="font-playfair text-6xl text-foreground mb-6">
                still.
              </h1>
              <p className="text-muted-foreground font-sans text-base leading-relaxed mb-16">
                A quiet space, just for you.
              </p>
              <button
                type="button"
                data-ocid="onboarding.begin.primary_button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-sans text-sm tracking-wider px-8 py-3 rounded-full transition-opacity duration-200 hover:opacity-80"
              >
                Begin
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <p className="font-sans text-xs text-muted-foreground tracking-widest uppercase mb-6">
                one question
              </p>
              <h2 className="font-playfair text-3xl text-foreground leading-snug mb-10">
                What are you focusing on right now?
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-10">
                {FOCUS_OPTIONS.map((option) => {
                  const isSelected = selectedFocus === option.value;
                  return (
                    <button
                      type="button"
                      key={option.value}
                      data-ocid={`onboarding.${option.value}.button`}
                      onClick={() => setSelectedFocus(option.value)}
                      className={`py-4 px-4 rounded-2xl border text-left transition-all duration-200 ${
                        isSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "bg-card border-border text-foreground hover:border-muted-foreground"
                      }`}
                    >
                      <div
                        className={`font-playfair text-lg leading-tight ${
                          isSelected
                            ? "text-primary-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {option.label}
                      </div>
                      <div
                        className={`font-sans text-xs mt-1 leading-tight ${
                          isSelected
                            ? "text-primary-foreground opacity-80"
                            : "text-muted-foreground"
                        }`}
                      >
                        {option.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                data-ocid="onboarding.continue.primary_button"
                onClick={() => setStep(3)}
                disabled={!selectedFocus}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-sans text-sm tracking-wider px-8 py-3 rounded-full transition-opacity duration-200 hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <div className="mb-6 text-4xl">✦</div>
              <h2 className="font-playfair text-4xl text-foreground mb-4">
                You&apos;re all set.
              </h2>
              <p className="text-muted-foreground font-sans text-sm leading-relaxed mb-14">
                Your space is ready whenever you need it.
              </p>
              <button
                type="button"
                data-ocid="onboarding.enter.primary_button"
                onClick={handleComplete}
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-sans text-sm tracking-wider px-8 py-3 rounded-full transition-opacity duration-200 hover:opacity-80 disabled:opacity-60"
              >
                {isSaving ? "One moment..." : "Enter Still"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
