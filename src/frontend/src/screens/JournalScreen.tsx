import { Skeleton } from "@/components/ui/skeleton";
import { PenLine, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDeleteJournalEntry,
  useGetAllJournalEntries,
  useGetTodayJournalEntry,
  useSaveJournalEntry,
} from "../hooks/useQueries";

const CARD_BGS = [
  "bg-card-beige",
  "bg-card-blush",
  "bg-card-sage",
  "bg-card-offwhite",
];

const MOODS = [
  { emoji: "\uD83C\uDF3F", label: "peaceful" },
  { emoji: "\uD83C\uDF27", label: "heavy" },
  { emoji: "\u2728", label: "grateful" },
  { emoji: "\uD83C\uDF19", label: "reflective" },
  { emoji: "\uD83C\uDF05", label: "hopeful" },
];

const PROMPTS = [
  "What are you carrying today?",
  "What felt heavy, and what felt light?",
  "Who or what made you feel seen recently?",
  "What do you wish someone had said to you today?",
  "What are you slowly letting go of?",
  "Where did you feel most yourself today?",
  "What does your body need right now?",
  "What small thing brought you comfort?",
  "What are you afraid to admit, even to yourself?",
  "What would you tell your past self this week?",
  "What does your heart keep returning to?",
  "What are you outgrowing?",
  "What does rest look like for you right now?",
  "What are you learning about yourself lately?",
  "What felt unexpectedly hard today?",
  "What are you grateful for that you don't often name?",
  "What part of you needs more tenderness?",
  "Where did you feel resistance today?",
  "What would it feel like to ask for help?",
  "What story are you ready to rewrite?",
];

function epochDayToDate(epochDay: string): Date {
  return new Date(Number.parseInt(epochDay) * 86400000);
}

function formatEntryDate(epochDay: string): string {
  return epochDayToDate(epochDay).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatToday(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function getTodayKey(): string {
  return Math.floor(Date.now() / 86400000).toString();
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function JournalScreen() {
  const { identity } = useInternetIdentity();
  const isGuest = !identity;

  const { data: todayEntry, isLoading: todayLoading } =
    useGetTodayJournalEntry();
  const { data: allEntries, isLoading: allLoading } = useGetAllJournalEntries();
  const saveEntry = useSaveJournalEntry();
  const deleteEntry = useDeleteJournalEntry();

  const todayKey = getTodayKey();

  // Controlled textarea
  const [text, setText] = useState<string | null>(null);
  const resolvedText = text ?? todayEntry?.text ?? "";
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mood
  const moodKey = `still_mood_${todayKey}`;
  const [mood, setMood] = useState<string>(
    () => localStorage.getItem(moodKey) ?? "",
  );

  // Prompt dismiss
  const promptDismissKey = `still_prompt_dismissed_${todayKey}`;
  const [promptDismissed, setPromptDismissed] = useState<boolean>(
    () => localStorage.getItem(promptDismissKey) === "1",
  );
  const promptIndex = Math.floor(Date.now() / 86400000) % 20;

  // Expand/collapse past entries
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  const pastEntries = (allEntries ?? []).filter((e) => e.date !== todayKey);
  const filteredEntries = searchQuery
    ? pastEntries.filter((e) =>
        e.text.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : pastEntries;
  const isLoading = todayLoading || allLoading;

  function handleBlur() {
    const trimmed = resolvedText.trim();
    if (trimmed) {
      saveEntry.mutate({ date: todayKey, text: trimmed });
    }
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const trimmed = val.trim();
      if (trimmed) saveEntry.mutate({ date: todayKey, text: trimmed });
    }, 2000);
  }

  function selectMood(label: string) {
    const next = mood === label ? "" : label;
    setMood(next);
    if (next) localStorage.setItem(moodKey, next);
    else localStorage.removeItem(moodKey);
  }

  function dismissPrompt() {
    setPromptDismissed(true);
    localStorage.setItem(promptDismissKey, "1");
  }

  function toggleExpand(date: string) {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  if (isGuest) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center px-8 pt-16 pb-8 min-h-full"
      >
        <header className="w-full mb-12">
          <h1 className="font-playfair text-3xl text-foreground">journal.</h1>
          <p className="font-sans text-xs text-muted-foreground mt-1 tracking-widest uppercase">
            {formatToday()}
          </p>
        </header>
        <div
          className="flex flex-col items-center justify-center flex-1 text-center"
          data-ocid="journal.empty_state"
        >
          <PenLine
            size={28}
            strokeWidth={1.2}
            className="text-muted-foreground mb-5"
          />
          <p className="font-playfair text-xl text-foreground mb-2">
            Your daily pages
          </p>
          <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-xs">
            Sign in to begin writing. A quiet, private space for whatever is on
            your mind.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col px-6 pt-14 pb-8"
    >
      {/* Header */}
      <header className="mb-6">
        <h1 className="font-playfair text-3xl text-foreground">journal.</h1>
        <p className="font-sans text-xs text-muted-foreground mt-1 tracking-widest uppercase">
          {formatToday()}
        </p>
      </header>

      {/* Mood strip */}
      <motion.section
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="mb-4"
        aria-label="Mood check-in"
      >
        <div className="flex gap-2 flex-wrap">
          {MOODS.map((m) => {
            const selected = mood === m.label;
            return (
              <button
                key={m.label}
                type="button"
                onClick={() => selectMood(m.label)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-sans text-[11px] transition-all duration-200 ${
                  selected
                    ? "bg-card-beige/80 text-foreground shadow-sm ring-1 ring-foreground/10"
                    : "bg-card-offwhite/60 text-muted-foreground hover:bg-card-beige/50"
                }`}
                data-ocid="journal.toggle"
                aria-pressed={selected}
              >
                <span className="text-base leading-none">{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Daily writing prompt */}
      <AnimatePresence>
        {!promptDismissed && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.35 }}
            className="mb-4"
          >
            <div className="bg-card-sage/70 rounded-2xl px-5 py-3.5 relative">
              <button
                type="button"
                onClick={dismissPrompt}
                className="absolute top-3 right-3 p-0.5 text-muted-foreground hover:text-foreground transition-opacity duration-200 hover:opacity-60"
                aria-label="Dismiss prompt"
                data-ocid="journal.close_button"
              >
                <X size={12} strokeWidth={1.5} />
              </button>
              <p className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
                today&#39;s prompt
              </p>
              <p className="font-playfair italic text-sm text-foreground/80 pr-5">
                {PROMPTS[promptIndex]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's writing area */}
      <section className="mb-10" aria-label="Today's journal entry">
        {isLoading ? (
          <div data-ocid="journal.loading_state">
            <Skeleton className="w-full h-36 rounded-2xl" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <div className="bg-card-offwhite rounded-2xl px-5 pt-4 pb-3">
              <textarea
                value={resolvedText}
                onChange={handleTextChange}
                onBlur={handleBlur}
                placeholder="What's on your mind today?"
                rows={5}
                className="journal-textarea"
                aria-label="Today's journal entry"
                data-ocid="journal.textarea"
              />
              <div className="flex items-center justify-between mt-1">
                <span className="font-sans text-[10px] text-muted-foreground">
                  {saveEntry.isPending ? "saving\u2026" : ""}
                </span>
                {wordCount(resolvedText) > 0 && (
                  <span
                    className="font-sans text-[10px] text-muted-foreground"
                    data-ocid="journal.success_state"
                  >
                    {wordCount(resolvedText)} words
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* Past entries */}
      {!isLoading && pastEntries.length > 0 && (
        <section aria-label="Earlier journal entries">
          <p className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest mb-3">
            Earlier
          </p>

          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={12}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="search entries\u2026"
              className="w-full bg-transparent border-none outline-none font-sans text-xs text-foreground placeholder:text-muted-foreground/60 pl-7 pr-7 py-1.5"
              data-ocid="journal.search_input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-opacity duration-200"
                aria-label="Clear search"
                data-ocid="journal.cancel_button"
              >
                <X size={11} strokeWidth={1.5} />
              </button>
            )}
            <div className="h-px bg-foreground/8 mt-0.5" />
          </div>

          {filteredEntries.length === 0 && searchQuery ? (
            <p
              className="font-sans text-xs text-muted-foreground text-center py-6"
              data-ocid="journal.empty_state"
            >
              nothing found
            </p>
          ) : (
            <ul className="space-y-3" data-ocid="journal.list">
              <AnimatePresence initial={false}>
                {filteredEntries.map((entry, idx) => {
                  const bgClass = CARD_BGS[idx % CARD_BGS.length];
                  const isLong = entry.text.length > 120;
                  const isExpanded = expandedDates.has(entry.date);

                  return (
                    <motion.li
                      key={entry.date}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.3 }}
                      data-ocid={`journal.item.${idx + 1}`}
                    >
                      <div
                        className={`w-full rounded-2xl px-5 py-4 ${bgClass}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest mb-1.5">
                              {formatEntryDate(entry.date)}
                            </p>
                            <div className="overflow-hidden">
                              <p className="font-sans text-sm text-foreground leading-relaxed">
                                {isExpanded || !isLong
                                  ? entry.text
                                  : `${entry.text.slice(0, 120)}\u2026`}
                              </p>
                            </div>
                            {isLong && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(entry.date)}
                                className="mt-1.5 font-sans text-[10px] text-muted-foreground cursor-pointer hover:text-foreground transition-colors duration-200"
                                data-ocid="journal.toggle"
                              >
                                {isExpanded
                                  ? "read less \u2191"
                                  : "read more \u2193"}
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteEntry.mutate(entry.date)}
                            disabled={deleteEntry.isPending}
                            aria-label="Delete journal entry"
                            className="shrink-0 mt-0.5 p-1 rounded-full text-muted-foreground hover:text-foreground transition-opacity duration-200 hover:opacity-60"
                            data-ocid={`journal.delete_button.${idx + 1}`}
                          >
                            <X size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      )}
    </motion.div>
  );
}
