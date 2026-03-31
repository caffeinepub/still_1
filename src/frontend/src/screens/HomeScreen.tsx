import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Heart, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { BgColor, FocusArea } from "../backend";
import {
  type AffirmationCategory,
  getRandomAffirmation,
} from "../data/affirmations";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useGetTodayIntention,
  useSaveAffirmation,
  useSetDailyIntention,
} from "../hooks/useQueries";

const CARD_BGS = [BgColor.beige, BgColor.blush, BgColor.sage, BgColor.offWhite];

const BG_CLASS: Record<BgColor, string> = {
  [BgColor.beige]: "bg-card-beige",
  [BgColor.blush]: "bg-card-blush",
  [BgColor.sage]: "bg-card-sage",
  [BgColor.offWhite]: "bg-card-offwhite",
};

function randomBg() {
  return CARD_BGS[Math.floor(Math.random() * CARD_BGS.length)];
}

function focusToCategory(f: FocusArea): AffirmationCategory {
  const map: Record<FocusArea, AffirmationCategory> = {
    [FocusArea.calm]: "calm",
    [FocusArea.healing]: "healing",
    [FocusArea.career]: "career",
    [FocusArea.confidence]: "confidence",
  };
  return map[f] ?? "calm";
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export default function HomeScreen() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const isGuest = !identity;

  const { data: profile } = useGetCallerUserProfile();
  const { data: intention } = useGetTodayIntention();
  const saveAffirmation = useSaveAffirmation();
  const setIntentionMutation = useSetDailyIntention();

  const focusArea = identity
    ? (profile?.focusArea ?? FocusArea.calm)
    : ((localStorage.getItem("still_focus_area") as FocusArea) ??
      FocusArea.calm);

  const focusAreaRef = useRef(focusArea);
  focusAreaRef.current = focusArea;

  const [affirmation, setAffirmation] = useState(() => ({
    text: getRandomAffirmation(focusToCategory(focusArea)),
    bg: randomBg(),
  }));
  const [isSaved, setIsSaved] = useState(false);

  const handleRefresh = useCallback(() => {
    const text = getRandomAffirmation(focusToCategory(focusAreaRef.current));
    setAffirmation({ text, bg: randomBg() });
    setIsSaved(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (isGuest || isSaved || !actor) return;
    try {
      await saveAffirmation.mutateAsync({
        text: affirmation.text,
        backgroundColor: affirmation.bg,
        timestamp: BigInt(Date.now()),
      });
      setIsSaved(true);
    } catch {
      // Silent fail
    }
  }, [isGuest, isSaved, affirmation, saveAffirmation, actor]);

  function handleIntentionBlur(e: React.FocusEvent<HTMLInputElement>) {
    const text = e.target.value.trim();
    if (text) setIntentionMutation.mutate(text);
  }

  function handleIntentionKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") e.currentTarget.blur();
  }

  return (
    <div className="flex flex-col items-center px-6 pt-14 pb-8 min-h-full">
      {/* Wordmark + Date */}
      <header className="text-center mb-2">
        <h1 className="font-playfair text-4xl text-foreground tracking-wide">
          still.
        </h1>
        <p className="font-sans text-xs text-muted-foreground mt-1 tracking-widest">
          {formatDate()}
        </p>
      </header>

      {/* Daily Intention */}
      <div className="w-full max-w-xs mb-10 mt-4">
        <input
          key={
            intention === undefined
              ? "loading"
              : `intention-${intention?.date ?? "none"}`
          }
          defaultValue={intention?.text ?? ""}
          onBlur={handleIntentionBlur}
          onKeyDown={handleIntentionKeyDown}
          placeholder="Set an intention for today..."
          maxLength={80}
          className="intention-input"
          aria-label="Daily intention"
          data-ocid="home.intention.input"
        />
      </div>

      {/* Affirmation Card area */}
      <div
        className="w-full flex-1 flex flex-col items-center"
        style={{ minHeight: "55vh" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={affirmation.text}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeInOut" }}
            className="w-full"
            data-ocid="home.affirmation.card"
          >
            <div
              className={`w-full rounded-[24px] shadow-card flex flex-col items-center justify-between px-8 py-10 ${
                BG_CLASS[affirmation.bg]
              }`}
              style={{ minHeight: "55vh" }}
            >
              <div className="flex-1 flex items-center justify-center">
                <p className="font-playfair text-2xl text-foreground text-center leading-relaxed">
                  {affirmation.text}
                </p>
              </div>
              <div className="mt-8 flex items-center justify-center">
                {isGuest ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Save affirmation — sign in required"
                        className="p-2 rounded-full text-muted-foreground transition-opacity duration-200 hover:opacity-60"
                        data-ocid="home.save_button"
                      >
                        <Heart size={18} strokeWidth={1.5} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="font-sans text-xs bg-foreground text-background"
                    >
                      Sign in to save
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <button
                    type="button"
                    onClick={handleSave}
                    aria-label={isSaved ? "Saved" : "Save affirmation"}
                    disabled={saveAffirmation.isPending}
                    className="p-2 rounded-full transition-all duration-200 text-muted-foreground hover:text-foreground"
                    data-ocid="home.save_button"
                  >
                    <Heart
                      size={18}
                      strokeWidth={1.5}
                      fill={isSaved ? "currentColor" : "none"}
                      className={isSaved ? "text-foreground" : ""}
                    />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Refresh — below card */}
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Generate new affirmation"
          className="mt-5 p-2 rounded-full text-muted-foreground transition-colors duration-300 hover:text-foreground"
          data-ocid="home.refresh.secondary_button"
        >
          <RotateCcw size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
