import assert from "node:assert/strict";
import "../tests/setup-dom.mjs";
import test from "node:test";

const {
  CSS_VARIABLE,
  DEFAULT_COLLAPSED_LINES,
  MAX_COLLAPSED_LINES,
  MIN_COLLAPSED_LINES,
  STORAGE_KEY,
  applyUserPromptCollapsedLines,
  clampUserPromptCollapsedLines,
  storedUserPromptCollapsedLines,
} = await import("./useUserPromptCollapsedLines.ts");

test("has expected defaults and storage key", () => {
  assert.equal(STORAGE_KEY, "omp-web:user-prompt-collapsed-lines");
  assert.equal(CSS_VARIABLE, "--user-bubble-collapsed-lines");
  assert.equal(DEFAULT_COLLAPSED_LINES, 1);
  assert.equal(MIN_COLLAPSED_LINES, 1);
  assert.equal(MAX_COLLAPSED_LINES, 100);
});

test("clamps line counts and falls back on invalid values", () => {
  assert.equal(clampUserPromptCollapsedLines(1), 1);
  assert.equal(clampUserPromptCollapsedLines(12), 12);
  assert.equal(clampUserPromptCollapsedLines(100), 100);
  assert.equal(clampUserPromptCollapsedLines(0), 1);
  assert.equal(clampUserPromptCollapsedLines(-5), 1);
  assert.equal(clampUserPromptCollapsedLines(101), 100);
  assert.equal(clampUserPromptCollapsedLines(12.6), 13);
  assert.equal(clampUserPromptCollapsedLines(NaN), 1);
  assert.equal(clampUserPromptCollapsedLines(Infinity), 1);
});

test("unset or invalid stored values fall back to one line", () => {
  localStorage.removeItem(STORAGE_KEY);
  assert.equal(storedUserPromptCollapsedLines(), 1);
  localStorage.setItem(STORAGE_KEY, "bogus");
  assert.equal(storedUserPromptCollapsedLines(), 1);
});

test("applying a line count persists it and updates the CSS variable", () => {
  applyUserPromptCollapsedLines(12);
  assert.equal(localStorage.getItem(STORAGE_KEY), "12");
  assert.equal(document.documentElement.style.getPropertyValue(CSS_VARIABLE), "12");
  assert.equal(storedUserPromptCollapsedLines(), 12);

  applyUserPromptCollapsedLines(0);
  assert.equal(localStorage.getItem(STORAGE_KEY), "1");
  assert.equal(document.documentElement.style.getPropertyValue(CSS_VARIABLE), "1");
});
