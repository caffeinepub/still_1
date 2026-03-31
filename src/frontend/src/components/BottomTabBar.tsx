import type { LucideProps } from "lucide-react";
import { Bookmark, Home, PenLine, User } from "lucide-react";

type Tab = "home" | "saved" | "journal" | "profile";

interface BottomTabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const TABS: {
  id: Tab;
  icon: React.ComponentType<LucideProps>;
  label: string;
}[] = [
  { id: "home", icon: Home, label: "Home" },
  { id: "saved", icon: Bookmark, label: "Saved" },
  { id: "journal", icon: PenLine, label: "Journal" },
  { id: "profile", icon: User, label: "Profile" },
];

export default function BottomTabBar({
  activeTab,
  onTabChange,
}: BottomTabBarProps) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-background border-t border-border z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      role="tablist"
      aria-label="App navigation"
    >
      <div className="flex items-center justify-around px-2 py-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-label={tab.label}
              data-ocid={`nav.${tab.id}.tab`}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center gap-1 px-4 py-1 transition-opacity duration-200"
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2.0 : 1.5}
                className={
                  isActive ? "text-foreground" : "text-muted-foreground"
                }
              />
              <span
                className={`text-[10px] font-sans tracking-wide transition-colors duration-200 ${
                  isActive ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
