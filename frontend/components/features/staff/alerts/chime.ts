import type { StaffActivityKind } from "@/lib/staff-activity";

/**
 * Alert sounds, made with the Web Audio API (no sound files to load). Each kind has its own tune so
 * staff can tell an order from a payment without looking. Browsers only allow sound after the
 * person has clicked or tapped the page once, so `unlock` is called on the first interaction.
 */

type Note = { frequency: number; at: number; length: number };

const TUNES: Record<StaffActivityKind, Note[]> = {
  // Rising three notes: hard to miss in a busy kitchen
  "order.placed": [
    { frequency: 659.25, at: 0, length: 0.18 },
    { frequency: 783.99, at: 0.16, length: 0.18 },
    { frequency: 1046.5, at: 0.32, length: 0.42 },
  ],
  // Bright "ka-ching"
  "order.paid": [
    { frequency: 1318.5, at: 0, length: 0.12 },
    { frequency: 1760, at: 0.1, length: 0.38 },
  ],
  // Soft two-note door chime
  "reservation.requested": [
    { frequency: 880, at: 0, length: 0.3 },
    { frequency: 698.46, at: 0.24, length: 0.5 },
  ],
  "enquiry.received": [
    { frequency: 783.99, at: 0, length: 0.25 },
    { frequency: 659.25, at: 0.2, length: 0.45 },
  ],
};

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  context ??= new AudioContext();
  return context;
}

/** True once the browser lets the page play sound */
export const soundReady = () => audio()?.state === "running";

export async function unlockSound(): Promise<boolean> {
  const ctx = audio();
  if (!ctx) return false;
  if (ctx.state !== "running") await ctx.resume().catch(() => {});
  return ctx.state === "running";
}

export function playChime(kind: StaffActivityKind, volume = 0.35): void {
  const ctx = audio();
  if (!ctx || ctx.state !== "running") return;
  const start = ctx.currentTime + 0.02;
  for (const note of TUNES[kind]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = note.frequency;
    // Quick attack and a smooth fade, like a bell, with no click at the end
    gain.gain.setValueAtTime(0, start + note.at);
    gain.gain.linearRampToValueAtTime(volume, start + note.at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + note.at + note.length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start + note.at);
    osc.stop(start + note.at + note.length + 0.05);
  }
}

/** When several things arrive at once, play the most important one's tune */
export const MOST_IMPORTANT: StaffActivityKind[] = ["order.placed", "order.paid", "reservation.requested", "enquiry.received"];
