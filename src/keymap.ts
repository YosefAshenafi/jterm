/**
 * App shortcuts, normalised across platforms.
 *
 * The handlers speak macOS: ⌘ + a key, with ⇧ meaning a second command on the
 * same key (⌘J toggles the panel, ⌘⇧J adds a terminal to it). On Windows/Linux
 * plain Ctrl belongs to the shell (^C, ^D, ^W, ^B, ^P…), so a chord there is
 * Ctrl+Shift+key, which leaves no Shift to tell the two commands apart. The
 * second command moves to a nearby key instead, and outside the terminal
 * (editor, text fields, tree) plain Ctrl works too, as in VS Code.
 */

export type Chord = {
  /** Lower-case key in macOS terms ("t", "1", "=", "]"…). */
  key: string;
  /** The ⇧ variant of the command. */
  shift: boolean;
  /** Typed with plain Ctrl (Windows/Linux, outside the terminal): good for
   * editor and panel commands, never for ones that act on a terminal pane. */
  plain?: boolean;
};

/** Ctrl+Shift+<code> on Windows/Linux → the macOS chord it stands for. */
const CTRL_SHIFT: Record<string, Chord> = {
  KeyE: { key: "d", shift: true }, // split top / bottom (⌘⇧D)
  KeyF: { key: "f", shift: true }, // search the folder (⌘⇧F)
  KeyG: { key: "g", shift: true }, // source control (⌘⇧G)
  Backquote: { key: "j", shift: true }, // new panel terminal (⌘⇧J), VS Code's Ctrl+Shift+`
  BracketLeft: { key: "[", shift: false },
  BracketRight: { key: "]", shift: false },
  Equal: { key: "=", shift: false },
  Minus: { key: "-", shift: false },
};

/** Plain Ctrl+<key> on Windows/Linux, honoured everywhere (as in Windows Terminal). */
const CTRL_ANYWHERE = new Set(["=", "+", "-", "0"]);

/** Plain Ctrl+<key> on Windows/Linux, honoured outside the terminal only. */
const CTRL_OUTSIDE_TERMINAL = new Set(["b", "f", "g", "j", "p", "s", "w"]);

type KeyLike = Pick<
  KeyboardEvent,
  "key" | "code" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey"
>;

/**
 * The app chord a keydown stands for, or null when it isn't one and should
 * reach the terminal, editor or field untouched.
 */
export function appChord(e: KeyLike, mac: boolean, inTerminal: boolean): Chord | null {
  if (mac) {
    if (!e.metaKey || e.ctrlKey) return null;
    return { key: e.key.toLowerCase(), shift: e.shiftKey };
  }
  if (!e.ctrlKey || e.metaKey || e.altKey) return null;

  if (e.shiftKey) {
    const mapped = CTRL_SHIFT[e.code];
    if (mapped) return mapped;
    // Read letters and digits from the physical key: with Shift held, e.key
    // is "!" for 1 and depends on the keyboard layout for punctuation.
    if (/^Key[A-Z]$/.test(e.code)) return { key: e.code.slice(3).toLowerCase(), shift: false };
    if (/^Digit[0-9]$/.test(e.code)) return { key: e.code.slice(5), shift: false };
    return null;
  }

  const k = e.key.toLowerCase();
  if (CTRL_ANYWHERE.has(k)) return { key: k, shift: false, plain: true };
  if (!inTerminal && CTRL_OUTSIDE_TERMINAL.has(k)) return { key: k, shift: false, plain: true };
  return null;
}

/**
 * A shortcut as the user types it on this platform, for tooltips. Pass the
 * macOS form ("⌘⇧F", "⌘M"); off macOS it becomes "Ctrl+Shift+F", "Ctrl+Shift+M".
 */
export function keyHint(macHint: string, mac: boolean): string {
  if (mac) return macHint;
  const known: Record<string, string> = {
    "⌘⇧D": "Ctrl+Shift+E",
    "⌘⇧J": "Ctrl+Shift+`",
    "⌘J": "Ctrl+Shift+J",
    "⌘B": "Ctrl+Shift+B",
    "⌘P": "Ctrl+Shift+P",
    "⌘S": "Ctrl+S",
    "⌘F": "Ctrl+F",
    "⌘G": "Ctrl+G",
  };
  if (known[macHint]) return known[macHint];
  return macHint.replace("⌘⇧", "Ctrl+Shift+").replace("⌘", "Ctrl+Shift+");
}
