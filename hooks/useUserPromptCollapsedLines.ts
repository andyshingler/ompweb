"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export const STORAGE_KEY = "omp-web:user-prompt-collapsed-lines";
export const CSS_VARIABLE = "--user-bubble-collapsed-lines";
export const DEFAULT_COLLAPSED_LINES = 1;
export const MIN_COLLAPSED_LINES = 1;
export const MAX_COLLAPSED_LINES = 100;

const listeners = new Set<() => void>();

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function notifyListeners(): void {
  listeners.forEach((cb) => cb());
}

export function clampUserPromptCollapsedLines(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_COLLAPSED_LINES;
  return Math.min(MAX_COLLAPSED_LINES, Math.max(MIN_COLLAPSED_LINES, Math.round(value)));
}

export function storedUserPromptCollapsedLines(): number {
  if (typeof window === "undefined") return DEFAULT_COLLAPSED_LINES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null || raw.trim() === "") return DEFAULT_COLLAPSED_LINES;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clampUserPromptCollapsedLines(parsed) : DEFAULT_COLLAPSED_LINES;
  } catch {
    return DEFAULT_COLLAPSED_LINES;
  }
}

function applyCssVariable(lines: number): void {
  if (typeof document !== "undefined") {
    document.documentElement.style.setProperty(CSS_VARIABLE, String(lines));
  }
}

export function applyUserPromptCollapsedLines(lines: number): number {
  const next = clampUserPromptCollapsedLines(lines);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // The preference still applies for this page load.
    }
  }
  applyCssVariable(next);
  notifyListeners();
  return next;
}

export function useUserPromptCollapsedLines() {
  const lines = useSyncExternalStore(
    subscribe,
    storedUserPromptCollapsedLines,
    () => DEFAULT_COLLAPSED_LINES,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = storedUserPromptCollapsedLines();
      applyCssVariable(next);
      notifyListeners();
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setLines = useCallback((next: number) => {
    applyUserPromptCollapsedLines(next);
  }, []);

  return { lines, setLines };
}
