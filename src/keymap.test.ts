import { describe, expect, it } from "vitest";
import { appChord, keyHint } from "./keymap";

const ev = (over: Partial<KeyboardEvent>) => ({
  key: "",
  code: "",
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...over,
});

describe("appChord on macOS", () => {
  it("passes ⌘ chords through with their shift", () => {
    expect(appChord(ev({ key: "J", metaKey: true, shiftKey: true }), true, true)).toEqual({
      key: "j",
      shift: true,
    });
    expect(appChord(ev({ key: "b", metaKey: true }), true, true)).toEqual({ key: "b", shift: false });
  });

  it("ignores Ctrl, which belongs to the shell", () => {
    expect(appChord(ev({ key: "c", ctrlKey: true }), true, true)).toBeNull();
  });
});

describe("appChord on Windows", () => {
  const win = (over: Partial<KeyboardEvent>, inTerminal = true) =>
    appChord(ev(over), false, inTerminal);

  it("maps Ctrl+Shift+letter to the plain ⌘ command", () => {
    expect(win({ key: "J", code: "KeyJ", ctrlKey: true, shiftKey: true })).toEqual({ key: "j", shift: false });
    expect(win({ key: "B", code: "KeyB", ctrlKey: true, shiftKey: true })).toEqual({ key: "b", shift: false });
    expect(win({ key: "T", code: "KeyT", ctrlKey: true, shiftKey: true })).toEqual({ key: "t", shift: false });
  });

  it("moves the ⇧ commands to their own keys", () => {
    expect(win({ key: "E", code: "KeyE", ctrlKey: true, shiftKey: true })).toEqual({ key: "d", shift: true });
    expect(win({ key: "F", code: "KeyF", ctrlKey: true, shiftKey: true })).toEqual({ key: "f", shift: true });
    expect(win({ key: "G", code: "KeyG", ctrlKey: true, shiftKey: true })).toEqual({ key: "g", shift: true });
    expect(win({ key: "~", code: "Backquote", ctrlKey: true, shiftKey: true })).toEqual({ key: "j", shift: true });
  });

  it("reads digits from the physical key, not the shifted character", () => {
    expect(win({ key: "!", code: "Digit1", ctrlKey: true, shiftKey: true })).toEqual({ key: "1", shift: false });
  });

  it("keeps plain Ctrl for the shell inside the terminal", () => {
    expect(win({ key: "c", code: "KeyC", ctrlKey: true })).toBeNull();
    expect(win({ key: "b", code: "KeyB", ctrlKey: true })).toBeNull();
    expect(win({ key: "w", code: "KeyW", ctrlKey: true })).toBeNull();
  });

  it("allows plain Ctrl outside the terminal, except for clipboard keys", () => {
    expect(win({ key: "s", code: "KeyS", ctrlKey: true }, false)).toMatchObject({ key: "s", shift: false, plain: true });
    expect(win({ key: "g", code: "KeyG", ctrlKey: true }, false)).toMatchObject({ key: "g", shift: false, plain: true });
    expect(win({ key: "c", code: "KeyC", ctrlKey: true }, false)).toBeNull();
    expect(win({ key: "v", code: "KeyV", ctrlKey: true }, false)).toBeNull();
  });

  it("zooms with plain Ctrl anywhere", () => {
    expect(win({ key: "=", code: "Equal", ctrlKey: true })).toMatchObject({ key: "=", shift: false, plain: true });
    expect(win({ key: "0", code: "Digit0", ctrlKey: true })).toMatchObject({ key: "0", shift: false, plain: true });
  });

  it("ignores AltGr and other modifiers", () => {
    expect(win({ key: "@", code: "KeyQ", ctrlKey: true, altKey: true })).toBeNull();
  });
});

describe("keyHint", () => {
  it("keeps macOS hints", () => expect(keyHint("⌘⇧F", true)).toBe("⌘⇧F"));
  it("spells out Windows chords", () => {
    expect(keyHint("⌘⇧F", false)).toBe("Ctrl+Shift+F");
    expect(keyHint("⌘M", false)).toBe("Ctrl+Shift+M");
    expect(keyHint("⌘⇧J", false)).toBe("Ctrl+Shift+`");
    expect(keyHint("⌘J", false)).toBe("Ctrl+Shift+J");
  });
});
