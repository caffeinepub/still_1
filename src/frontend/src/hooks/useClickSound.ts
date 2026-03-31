import { useEffect } from "react";

function playPeacefulClick() {
  try {
    const ctx = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    )();

    // Soft sine-wave chime: a gentle high note that fades quickly
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5 — soft, bright
    oscillator.frequency.exponentialRampToValueAtTime(
      660,
      ctx.currentTime + 0.12,
    ); // gentle fall

    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.25);

    oscillator.onended = () => ctx.close();
  } catch {
    // Silently ignore if audio is unavailable
  }
}

export function useClickSound() {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const clickable = target.closest(
        "button, [role='button'], a, [role='tab'], [role='switch'], label[for]",
      );
      if (clickable) playPeacefulClick();
    };

    document.addEventListener("click", handler, { capture: true });
    return () =>
      document.removeEventListener("click", handler, { capture: true });
  }, []);
}
