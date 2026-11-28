import { keyHint } from "./keymap";

export const isMac =
  /mac/i.test(navigator.platform) || /mac/i.test(navigator.userAgent);

/** A shortcut for tooltips, written the macOS way ("⌘⇧F") and shown in this
 * platform's keys ("Ctrl+Shift+F" on Windows). */
export const hint = (macHint: string) => keyHint(macHint, isMac);
