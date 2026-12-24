const NON_PRINTABLE_MODIFIERS = new Set([
  "mod",
  "ctrl",
  "control",
  "alt",
  "option",
  "meta",
  "cmd",
  "command",
]);

const NON_PRINTABLE_KEYS = new Set([
  "escape",
  "esc",
  "enter",
  "return",
  "tab",
  "backspace",
  "delete",
  "del",
  "insert",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "up",
  "down",
  "left",
  "right",
  "home",
  "end",
  "pageup",
  "pagedown",
  "capslock",
  "numlock",
  "scrolllock",
  "pause",
  "printscreen",
  "contextmenu",
  "f1",
  "f2",
  "f3",
  "f4",
  "f5",
  "f6",
  "f7",
  "f8",
  "f9",
  "f10",
  "f11",
  "f12",
]);

function parseShortcutChord(chord: string): { modifiers: string[]; key: string } {
  const trimmed = chord.trim().toLowerCase();
  if (!trimmed) return { modifiers: [], key: "" };
  if (trimmed === "+") return { modifiers: [], key: "+" };

  const endsWithPlus = trimmed.endsWith("++");
  const rawParts = (endsWithPlus ? trimmed.slice(0, -1) : trimmed).split("+");
  const parts = rawParts.filter(Boolean);
  if (endsWithPlus) {
    parts.push("+");
  }
  if (parts.length === 0) return { modifiers: [], key: "" };
  return {
    modifiers: parts.slice(0, -1),
    key: parts[parts.length - 1] ?? "",
  };
}

/**
 * Returns true when a shortcut binding relies solely on printable character keys
 * (optionally combined only with Shift) without a non-printable modifier
 * (`mod`, `ctrl`, `alt`, `meta`). Per WCAG 2.2 SC 2.1.4, these shortcuts should
 * be turn-offable while modifier and non-printable navigation keys stay active.
 */
export function isSingleKeyShortcut(keys: string): boolean {
  const chords = keys.trim().split(/\s+/).filter(Boolean);
  if (chords.length === 0) return false;

  return chords.every((chord) => {
    const { modifiers, key } = parseShortcutChord(chord);
    if (!key) return false;
    if (modifiers.some((mod) => NON_PRINTABLE_MODIFIERS.has(mod))) {
      return false;
    }
    if (NON_PRINTABLE_KEYS.has(key)) {
      return false;
    }
    return key === "space" || key.length === 1;
  });
}
