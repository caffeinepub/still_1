import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import BottomTabBar from "./components/BottomTabBar";
import { useClickSound } from "./hooks/useClickSound";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import HomeScreen from "./screens/HomeScreen";
import JournalScreen from "./screens/JournalScreen";
import OnboardingScreen from "./screens/OnboardingScreen";
import ProfileScreen from "./screens/ProfileScreen";
import SavedScreen from "./screens/SavedScreen";

type Tab = "home" | "saved" | "journal" | "profile";
type AppState = "loading" | "onboarding" | "ready";

function SplashScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-center"
      >
        <h1 className="font-playfair text-5xl text-foreground tracking-wide">
          still.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground font-sans tracking-widest uppercase">
          a moment, just for you
        </p>
      </motion.div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [onboardingOverride, setOnboardingOverride] = useState<boolean | null>(
    null,
  );

  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();

  useClickSound();

  const appState = useMemo((): AppState => {
    // Local override wins immediately (just completed onboarding)
    if (onboardingOverride === true) return "ready";

    if (isInitializing) return "loading";

    if (!identity) {
      // Guest — check localStorage
      return localStorage.getItem("still_onboarding_completed")
        ? "ready"
        : "onboarding";
    }

    // Logged-in user — need profile data
    if (profileLoading || profile === undefined) return "loading";

    return profile?.onboardingCompleted ? "ready" : "onboarding";
  }, [onboardingOverride, isInitializing, identity, profile, profileLoading]);

  if (appState === "loading") return <SplashScreen />;

  if (appState === "onboarding") {
    return (
      <TooltipProvider>
        <OnboardingScreen onComplete={() => setOnboardingOverride(true)} />
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div
        className="bg-background flex justify-center"
        style={{ minHeight: "100dvh" }}
      >
        <div
          className="w-full max-w-[430px] flex flex-col relative"
          style={{ minHeight: "100dvh" }}
        >
          <main className="flex-1 overflow-y-auto pb-20">
            <AnimatePresence mode="wait">
              {activeTab === "home" && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="min-h-full"
                >
                  <HomeScreen />
                </motion.div>
              )}
              {activeTab === "saved" && (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="min-h-full"
                >
                  <SavedScreen />
                </motion.div>
              )}
              {activeTab === "journal" && (
                <motion.div
                  key="journal"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="min-h-full"
                >
                  <JournalScreen />
                </motion.div>
              )}
              {activeTab === "profile" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="min-h-full"
                >
                  <ProfileScreen />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
          <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>
    </TooltipProvider>
  );
}
