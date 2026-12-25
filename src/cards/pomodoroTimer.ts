import { createSignal, type Accessor } from "solid-js";

export type PomodoroPhase = "focus" | "break";
export type PomodoroStatus = "idle" | "running" | "paused";

export interface PomodoroPreset {
  id: string;
  label: string;
  focusMinutes: number;
  breakMinutes: number;
  /** Optional exact duration in seconds (takes precedence over `focusMinutes`). */
  focusSec?: number;
  /** Optional exact duration in seconds (takes precedence over `breakMinutes`). */
  breakSec?: number;
}

export interface PomodoroPhaseCompleteEvent {
  completedPhase: PomodoroPhase;
  nextPhase: PomodoroPhase;
  completedCount: number;
}

export interface CreatePomodoroTimerOptions {
  presets?: readonly PomodoroPreset[];
  initialPresetId?: string;
  initialPhase?: PomodoroPhase;
  initialCompletedCount?: number;
  initialSoundEnabled?: boolean;
  autoStartBreak?: boolean;
  autoStartFocus?: boolean;
  tickMs?: number;
  now?: () => number;
  playSound?: (phase: PomodoroPhase) => void;
  onPhaseComplete?: (event: PomodoroPhaseCompleteEvent) => void;
}

export const DEFAULT_POMODORO_PRESETS: readonly PomodoroPreset[] = [
  { id: "classic", label: "25/5", focusMinutes: 25, breakMinutes: 5 },
  { id: "deep", label: "45/10", focusMinutes: 45, breakMinutes: 10 },
  { id: "exam", label: "60/15", focusMinutes: 60, breakMinutes: 15 },
];

export function formatPomodoroClock(totalSec: number): string {
  const safe = Number.isFinite(totalSec) ? Math.max(0, Math.floor(totalSec)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function resolvePresetDurationSec(preset: PomodoroPreset, phase: PomodoroPhase): number {
  const raw =
    phase === "focus"
      ? (preset.focusSec ?? Math.round(preset.focusMinutes * 60))
      : (preset.breakSec ?? Math.round(preset.breakMinutes * 60));
  if (!Number.isFinite(raw)) return phase === "focus" ? 1500 : 300;
  return Math.max(1, Math.round(raw));
}

/**
 * Plays a gentle two-note chime via Web Audio API with zero external assets.
 * Safely no-ops in non-browser or restricted audio environments.
 */
export function playPomodoroChime(phase: PomodoroPhase = "focus"): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const start = ctx.currentTime;
    const notes = phase === "focus" ? [587.33, 880] : [659.25, 523.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, start + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.11, start + idx * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + idx * 0.16 + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + idx * 0.16);
      osc.stop(start + idx * 0.16 + 0.38);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore autoplay / restricted audio context errors
  }
}

export interface PomodoroController {
  presets: Accessor<readonly PomodoroPreset[]>;
  activePresetId: Accessor<string>;
  activePreset: Accessor<PomodoroPreset>;
  phase: Accessor<PomodoroPhase>;
  status: Accessor<PomodoroStatus>;
  remainingSec: Accessor<number>;
  totalSec: Accessor<number>;
  progress: Accessor<number>;
  completedCount: Accessor<number>;
  soundEnabled: Accessor<boolean>;
  autoStartBreak: Accessor<boolean>;
  lastCompletedPhase: Accessor<PomodoroPhase | null>;
  start: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  skipPhase: () => void;
  setPhase: (next: PomodoroPhase) => void;
  selectPreset: (presetId: string) => void;
  setCustomDuration: (focusMinutes: number, breakMinutes: number, label?: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setAutoStartBreak: (enabled: boolean) => void;
  setCompletedCount: (count: number) => void;
  sync: () => void;
  dispose: () => void;
}

export function createPomodoroTimer(options: CreatePomodoroTimerOptions = {}): PomodoroController {
  const presetList =
    options.presets && options.presets.length > 0 ? options.presets : DEFAULT_POMODORO_PRESETS;
  const initialPreset = presetList.find((p) => p.id === options.initialPresetId) ?? presetList[0]!;
  const initialPhase: PomodoroPhase = options.initialPhase ?? "focus";
  const initialTotalSec = resolvePresetDurationSec(initialPreset, initialPhase);
  const tickMs = Math.max(50, options.tickMs ?? 250);
  const now = options.now ?? (() => Date.now());
  const playSound = options.playSound ?? playPomodoroChime;

  const initialCompletedCount = Math.max(0, Math.floor(options.initialCompletedCount ?? 0));
  const initialSoundEnabled = options.initialSoundEnabled ?? true;
  const initialAutoStartBreak = Boolean(options.autoStartBreak);

  let curActivePresetId = initialPreset.id;
  let curCustomPreset: PomodoroPreset | null = null;
  let curPhase: PomodoroPhase = initialPhase;
  let curStatus: PomodoroStatus = "idle";
  let curRemainingSec = initialTotalSec;
  let curCompletedCount = initialCompletedCount;
  let curSoundEnabled = initialSoundEnabled;
  let curAutoStartBreak = initialAutoStartBreak;

  const presets: Accessor<readonly PomodoroPreset[]> = () => presetList;
  const [activePresetId, setActivePresetId] = createSignal<string>(initialPreset.id);
  const [customPreset, setCustomPreset] = createSignal<PomodoroPreset | null>(null);
  const [phase, setPhaseSignal] = createSignal<PomodoroPhase>(initialPhase);
  const [status, setStatus] = createSignal<PomodoroStatus>("idle");
  const [totalSec, setTotalSec] = createSignal<number>(initialTotalSec);
  const [remainingSec, setRemainingSec] = createSignal<number>(initialTotalSec);
  const [completedCount, setCompletedCountSignal] = createSignal<number>(initialCompletedCount);
  const [soundEnabled, setSoundEnabledSignal] = createSignal<boolean>(initialSoundEnabled);
  const [autoStartBreak, setAutoStartBreakSignal] = createSignal<boolean>(initialAutoStartBreak);
  const [lastCompletedPhase, setLastCompletedPhase] = createSignal<PomodoroPhase | null>(null);

  const writeActivePresetId = (next: string) => {
    curActivePresetId = next;
    setActivePresetId(next);
  };
  const writeCustomPreset = (next: PomodoroPreset | null) => {
    curCustomPreset = next;
    setCustomPreset(next);
  };
  const writePhase = (next: PomodoroPhase) => {
    curPhase = next;
    setPhaseSignal(next);
  };
  const writeStatus = (next: PomodoroStatus) => {
    curStatus = next;
    setStatus(next);
  };
  const writeTotalSec = (next: number) => {
    setTotalSec(next);
  };
  const writeRemainingSec = (next: number) => {
    curRemainingSec = next;
    setRemainingSec(next);
  };
  const writeCompletedCount = (next: number) => {
    curCompletedCount = next;
    setCompletedCountSignal(next);
  };
  const writeSoundEnabled = (next: boolean) => {
    curSoundEnabled = next;
    setSoundEnabledSignal(next);
  };
  const writeAutoStartBreak = (next: boolean) => {
    curAutoStartBreak = next;
    setAutoStartBreakSignal(next);
  };

  const readActivePreset = (): PomodoroPreset => {
    if (curActivePresetId === "custom" && curCustomPreset) {
      return curCustomPreset;
    }
    return presetList.find((p) => p.id === curActivePresetId) ?? presetList[0]!;
  };

  const activePreset = (): PomodoroPreset => {
    if (activePresetId() === "custom") {
      const custom = customPreset();
      if (custom) return custom;
    }
    return presetList.find((p) => p.id === activePresetId()) ?? presetList[0]!;
  };

  const progress = (): number => {
    const total = totalSec();
    if (total <= 0) return 0;
    const elapsed = total - remainingSec();
    return Math.max(0, Math.min(1, elapsed / total));
  };

  let intervalId: ReturnType<typeof setInterval> | null = null;
  let endAtMs: number | null = null;
  let visibilityBound = false;

  const handleVisibilityChange = () => {
    if (typeof document !== "undefined" && document.visibilityState === "visible") {
      sync();
    }
  };

  function stopTicker() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    if (visibilityBound && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      visibilityBound = false;
    }
    endAtMs = null;
  }

  function startTicker() {
    stopTicker();
    endAtMs = now() + curRemainingSec * 1000;
    intervalId = setInterval(sync, tickMs);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
      visibilityBound = true;
    }
  }

  function finishCurrentPhase() {
    const completedPhase = curPhase;
    const nextPhase: PomodoroPhase = completedPhase === "focus" ? "break" : "focus";
    stopTicker();

    const nextCount = completedPhase === "focus" ? curCompletedCount + 1 : curCompletedCount;
    if (completedPhase === "focus") {
      writeCompletedCount(nextCount);
    }

    setLastCompletedPhase(completedPhase);
    writePhase(nextPhase);
    const nextTotal = resolvePresetDurationSec(readActivePreset(), nextPhase);
    writeTotalSec(nextTotal);
    writeRemainingSec(nextTotal);
    writeStatus("idle");

    if (curSoundEnabled) {
      playSound(completedPhase);
    }

    options.onPhaseComplete?.({
      completedPhase,
      nextPhase,
      completedCount: nextCount,
    });

    const shouldAutoStart =
      nextPhase === "break" ? curAutoStartBreak : Boolean(options.autoStartFocus);
    if (shouldAutoStart) {
      start();
    }
  }

  function sync() {
    if (curStatus !== "running" || endAtMs === null) return;
    const msLeft = endAtMs - now();
    if (msLeft <= 0) {
      writeRemainingSec(0);
      finishCurrentPhase();
      return;
    }
    const nextSec = Math.ceil(msLeft / 1000);
    if (nextSec !== curRemainingSec) {
      writeRemainingSec(nextSec);
    }
  }

  function start() {
    if (curStatus === "running") return;
    if (curRemainingSec <= 0) {
      const freshTotal = resolvePresetDurationSec(readActivePreset(), curPhase);
      writeTotalSec(freshTotal);
      writeRemainingSec(freshTotal);
    }
    setLastCompletedPhase(null);
    writeStatus("running");
    startTicker();
  }

  function pause() {
    if (curStatus !== "running") return;
    sync();
    if (curStatus !== "running") return;
    stopTicker();
    writeStatus("paused");
  }

  function toggle() {
    if (curStatus === "running") {
      pause();
    } else {
      start();
    }
  }

  function reset() {
    stopTicker();
    const freshTotal = resolvePresetDurationSec(readActivePreset(), curPhase);
    writeTotalSec(freshTotal);
    writeRemainingSec(freshTotal);
    writeStatus("idle");
    setLastCompletedPhase(null);
  }

  function setPhase(next: PomodoroPhase) {
    if (curPhase === next && curStatus === "idle") return;
    stopTicker();
    writePhase(next);
    const freshTotal = resolvePresetDurationSec(readActivePreset(), next);
    writeTotalSec(freshTotal);
    writeRemainingSec(freshTotal);
    writeStatus("idle");
    setLastCompletedPhase(null);
  }

  function skipPhase() {
    const next: PomodoroPhase = curPhase === "focus" ? "break" : "focus";
    setPhase(next);
  }

  function selectPreset(presetId: string) {
    const found = presetList.find((p) => p.id === presetId);
    if (!found) return;
    stopTicker();
    writeActivePresetId(found.id);
    const freshTotal = resolvePresetDurationSec(found, curPhase);
    writeTotalSec(freshTotal);
    writeRemainingSec(freshTotal);
    writeStatus("idle");
    setLastCompletedPhase(null);
  }

  function setCustomDuration(focusMinutes: number, breakMinutes: number, label?: string) {
    const focus = Number.isFinite(focusMinutes)
      ? Math.max(1, Math.min(180, Math.round(focusMinutes)))
      : 25;
    const brk = Number.isFinite(breakMinutes)
      ? Math.max(1, Math.min(60, Math.round(breakMinutes)))
      : 5;
    const preset: PomodoroPreset = {
      id: "custom",
      label: label?.trim() || `${focus}/${brk}`,
      focusMinutes: focus,
      breakMinutes: brk,
    };
    stopTicker();
    writeCustomPreset(preset);
    writeActivePresetId("custom");
    const freshTotal = resolvePresetDurationSec(preset, curPhase);
    writeTotalSec(freshTotal);
    writeRemainingSec(freshTotal);
    writeStatus("idle");
    setLastCompletedPhase(null);
  }

  function setAutoStartBreak(enabled: boolean) {
    writeAutoStartBreak(Boolean(enabled));
  }

  function setSoundEnabled(enabled: boolean) {
    writeSoundEnabled(Boolean(enabled));
  }

  function toggleSound() {
    writeSoundEnabled(!curSoundEnabled);
  }

  function setCompletedCount(count: number) {
    writeCompletedCount(Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0);
  }

  function dispose() {
    stopTicker();
  }

  return {
    presets,
    activePresetId,
    activePreset,
    phase,
    status,
    remainingSec,
    totalSec,
    progress,
    completedCount,
    soundEnabled,
    autoStartBreak,
    lastCompletedPhase,
    start,
    pause,
    toggle,
    reset,
    skipPhase,
    setPhase,
    selectPreset,
    setCustomDuration,
    setSoundEnabled,
    toggleSound,
    setAutoStartBreak,
    setCompletedCount,
    sync,
    dispose,
  };
}
