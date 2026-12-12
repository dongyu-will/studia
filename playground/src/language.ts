import { createSignal } from "solid-js";

type Language = "en" | "zh-CN";
const storageKey = "studia.playground.language";

function initialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "en" || saved === "zh-CN") return saved;
  } catch {
    // Storage may be blocked in an embedded preview.
  }
  return /^zh(?:-|$)/i.test(window.navigator.language) ? "zh-CN" : "en";
}

const [language, setLanguage] = createSignal<Language>(initialLanguage());
export { language };

export function t(english: string, chinese: string): string {
  return language() === "en" ? english : chinese;
}

export function toggleLanguage() {
  const next = language() === "en" ? "zh-CN" : "en";
  setLanguage(next);
  try {
    window.localStorage.setItem(storageKey, next);
  } catch {
    // The in-memory selection still works without storage.
  }
}
