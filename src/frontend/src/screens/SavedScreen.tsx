import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BgColor } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDeleteAffirmation,
  useGetSavedAffirmations,
} from "../hooks/useQueries";

const BG_CLASS: Record<BgColor, string> = {
  [BgColor.beige]: "bg-card-beige",
  [BgColor.blush]: "bg-card-blush",
  [BgColor.sage]: "bg-card-sage",
  [BgColor.offWhite]: "bg-card-offwhite",
};

export default function SavedScreen() {
  const { identity } = useInternetIdentity();
  const isGuest = !identity;

  const { data: saved, isLoading } = useGetSavedAffirmations();
  const deleteMutation = useDeleteAffirmation();

  if (isGuest) {
    return (
      <div className="flex flex-col items-center px-8 pt-16 pb-8 min-h-full">
        <header className="w-full mb-12">
          <h1 className="font-playfair text-3xl text-foreground">Saved</h1>
        </header>
        <div
          className="flex flex-col items-center justify-center flex-1 text-center"
          data-ocid="saved.empty_state"
        >
          <Bookmark
            size={28}
            strokeWidth={1.2}
            className="text-muted-foreground mb-5"
          />
          <p className="font-playfair text-xl text-foreground mb-2">
            A quiet collection
          </p>
          <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-xs">
            Sign in to save affirmations that resonate with you. They&apos;ll be
            here whenever you need them.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-6 pt-14 pb-8">
      <header className="mb-10">
        <h1 className="font-playfair text-3xl text-foreground">Saved</h1>
        <p className="font-sans text-xs text-muted-foreground mt-1 tracking-wide">
          {saved?.length ?? 0} affirmation{saved?.length !== 1 ? "s" : ""}
        </p>
      </header>

      {isLoading && (
        <div className="space-y-3" data-ocid="saved.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="w-full h-24 rounded-2xl" />
          ))}
        </div>
      )}

      {!isLoading && (!saved || saved.length === 0) && (
        <div
          className="flex flex-col items-center justify-center text-center py-20"
          data-ocid="saved.empty_state"
        >
          <Bookmark
            size={28}
            strokeWidth={1.2}
            className="text-muted-foreground mb-5"
          />
          <p className="font-playfair text-xl text-foreground mb-2">
            Nothing saved yet
          </p>
          <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-xs">
            Your favorites will live here. Tap the heart on any affirmation to
            save it.
          </p>
        </div>
      )}

      {!isLoading && saved && saved.length > 0 && (
        <ul className="space-y-3" data-ocid="saved.list">
          <AnimatePresence initial={false}>
            {saved.map((item, idx) => (
              <motion.li
                key={item.timestamp.toString()}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
                data-ocid={`saved.item.${idx + 1}`}
              >
                <div
                  className={`w-full rounded-2xl px-5 py-4 flex items-center justify-between gap-4 ${
                    BG_CLASS[item.backgroundColor]
                  }`}
                >
                  <p className="font-playfair text-base text-foreground leading-snug flex-1">
                    {item.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(item.timestamp)}
                    disabled={deleteMutation.isPending}
                    aria-label="Remove saved affirmation"
                    className="shrink-0 p-1 rounded-full text-muted-foreground hover:text-foreground transition-opacity duration-200 hover:opacity-60"
                    data-ocid={`saved.delete_button.${idx + 1}`}
                  >
                    <X size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
