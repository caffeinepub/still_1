import { Bell, Check, Pencil } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FocusArea } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useSaveCallerUserProfile,
} from "../hooks/useQueries";

const FOCUS_LABELS: Record<FocusArea, string> = {
  [FocusArea.confidence]: "Confidence",
  [FocusArea.healing]: "Healing",
  [FocusArea.career]: "Career",
  [FocusArea.calm]: "Calm",
};

const ALL_FOCUS: FocusArea[] = [
  FocusArea.confidence,
  FocusArea.healing,
  FocusArea.career,
  FocusArea.calm,
];

const REMINDER_SLOTS = [
  {
    time: "8–9 AM",
    label: "Morning",
    note: "Start your day grounded",
    hour: 8,
    minute: 30,
    message:
      "Good morning. Take a breath — today holds something good for you.",
  },
  {
    time: "11:11",
    label: "11:11",
    note: "A quiet moment in the middle",
    hour: 11,
    minute: 11,
    message: "11:11 — pause for a second. You're doing better than you think.",
  },
  {
    time: "10–11 PM",
    label: "Evening",
    note: "Close the day with kindness",
    hour: 22,
    minute: 30,
    message: "Before you sleep — you showed up today. That's enough.",
  },
];

function scheduleNotif(hour: number, minute: number, message: string) {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  const delay = target.getTime() - now.getTime();
  setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification("still.", { body: message });
    }
    scheduleNotif(hour, minute, message);
  }, delay);
}

export default function ProfileScreen() {
  const { identity, login, clear } = useInternetIdentity();
  const isGuest = !identity;

  const { data: profile } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [notifStatus, setNotifStatus] = useState<
    "idle" | "granted" | "denied" | "unsupported"
  >("idle");
  const [reminderText, setReminderText] = useState("");

  const currentFocus = identity
    ? (profile?.focusArea ?? FocusArea.calm)
    : ((localStorage.getItem("still_focus_area") as FocusArea) ??
      FocusArea.calm);

  async function handleFocusChange(newFocus: FocusArea) {
    if (identity && profile !== null && profile !== undefined) {
      await saveProfile.mutateAsync({ ...profile, focusArea: newFocus });
    } else if (identity) {
      await saveProfile.mutateAsync({
        focusArea: newFocus,
        onboardingCompleted: true,
      });
    } else {
      localStorage.setItem("still_focus_area", newFocus);
    }
    setIsEditingFocus(false);
  }

  async function handleEnableNotifications() {
    if (!("Notification" in window)) {
      setNotifStatus("unsupported");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotifStatus("granted");
      setReminderText("Reminders set");
      for (const slot of REMINDER_SLOTS) {
        scheduleNotif(slot.hour, slot.minute, slot.message);
      }
    } else {
      setNotifStatus("denied");
      setReminderText("Notifications blocked by your browser");
    }
  }

  return (
    <div className="flex flex-col px-6 pt-14 pb-12 min-h-full">
      <header className="mb-12">
        <h1 className="font-playfair text-4xl text-foreground">still.</h1>
      </header>

      {/* Focus area */}
      <section className="mb-8">
        <p className="font-sans text-xs text-muted-foreground tracking-widest uppercase mb-3">
          Your Focus
        </p>
        <div className="flex items-center gap-3">
          <span className="font-playfair text-xl text-foreground">
            {FOCUS_LABELS[currentFocus]}
          </span>
          {!isEditingFocus && (
            <button
              type="button"
              onClick={() => setIsEditingFocus(true)}
              aria-label="Edit focus area"
              className="p-1.5 rounded-full text-muted-foreground hover:text-foreground transition-opacity duration-200 hover:opacity-60"
              data-ocid="profile.focus.edit_button"
            >
              <Pencil size={13} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <AnimatePresence>
          {isEditingFocus && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-4 grid grid-cols-2 gap-2">
                {ALL_FOCUS.map((f) => (
                  <button
                    type="button"
                    key={f}
                    onClick={() => handleFocusChange(f)}
                    className={`py-2.5 px-4 rounded-xl border text-left text-sm font-sans transition-all duration-200 ${
                      currentFocus === f
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-card border-border text-foreground hover:border-muted-foreground"
                    }`}
                    data-ocid={`profile.${f}.button`}
                  >
                    {FOCUS_LABELS[f]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsEditingFocus(false)}
                className="mt-2 font-sans text-xs text-muted-foreground hover:text-foreground transition-opacity duration-200"
                data-ocid="profile.focus.cancel_button"
              >
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="border-t border-border mb-8" />

      {/* Gentle Reminders */}
      <section className="mb-8">
        <p className="font-sans text-xs text-muted-foreground tracking-widest uppercase mb-1">
          Gentle Reminders
        </p>
        <p className="font-sans text-xs text-muted-foreground mb-5">
          A soft nudge at meaningful moments
        </p>
        <div className="space-y-2 mb-5">
          {REMINDER_SLOTS.map((slot) => (
            <div
              key={slot.label}
              className="flex items-start gap-4 py-3 px-4 rounded-2xl bg-card border border-border"
            >
              <div className="flex flex-col flex-1">
                <span className="font-playfair text-base text-foreground">
                  {slot.label} · {slot.time}
                </span>
                <span className="font-sans text-xs text-muted-foreground mt-0.5">
                  {slot.note}
                </span>
              </div>
            </div>
          ))}
        </div>

        {notifStatus !== "granted" && (
          <button
            type="button"
            onClick={handleEnableNotifications}
            className="w-full py-3 rounded-full border border-border font-sans text-sm text-foreground hover:bg-secondary transition-colors duration-200"
            data-ocid="profile.notifications.primary_button"
          >
            <Bell size={14} strokeWidth={1.5} className="inline mr-2" />
            Enable Reminders
          </button>
        )}

        {reminderText && (
          <div
            className={`mt-3 flex items-center gap-2 font-sans text-xs ${
              notifStatus === "granted"
                ? "text-sage-text"
                : "text-muted-foreground"
            }`}
            data-ocid="profile.notifications.success_state"
          >
            {notifStatus === "granted" && <Check size={12} />}
            {reminderText}
          </div>
        )}
      </section>

      <div className="border-t border-border mb-8" />

      {/* Auth */}
      <section className="mt-auto">
        {isGuest ? (
          <div className="space-y-3">
            <p className="font-sans text-xs text-muted-foreground leading-relaxed">
              Sign in to save your affirmations and sync across devices.
            </p>
            <button
              type="button"
              onClick={login}
              className="w-full py-3 rounded-full bg-primary text-primary-foreground font-sans text-sm tracking-wide transition-opacity duration-200 hover:opacity-80"
              data-ocid="profile.auth.primary_button"
            >
              Sign In
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={clear}
            className="w-full py-3 rounded-full border border-border font-sans text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
            data-ocid="profile.auth.secondary_button"
          >
            Sign Out
          </button>
        )}
      </section>

      <footer className="mt-10 text-center">
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors duration-200"
        >
          © {new Date().getFullYear()}. Built with ♥ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
