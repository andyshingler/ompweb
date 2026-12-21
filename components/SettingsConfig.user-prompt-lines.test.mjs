import "../tests/setup-dom.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement } from "react";
const { cleanup, fireEvent, render, within } = await import("@testing-library/react/pure.js");
const { SettingsConfig } = await import("./SettingsConfig");

const noop = () => {};
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));
const settingsProps = {
  activeTab: "general",
  toolCallsDefaultCollapsed: false, onToolCallsDefaultCollapsedChange: noop,
  hideToolActivity: false, onHideToolActivityChange: noop,
  neverFoldActivity: false, onNeverFoldActivityChange: noop,
  showToolCallsUnfolded: false, onShowToolCallsUnfoldedChange: noop,
  expandThinkingByDefault: false, onExpandThinkingByDefaultChange: noop, onHideThinkingBlockChange: noop,
  providerUsageVisible: false, onProviderUsageVisibleChange: noop,
  scopeNativeSelectAll: false, onScopeNativeSelectAllChange: noop,
  openUrlAutomatically: false, onOpenUrlAutomaticallyChange: noop,
  cwd: null, remoteHost: false, cluster: false, sessionId: null,
  onModelsSaved: noop, onPluginsReloaded: noop,
  appUpdate: null, onRefreshAppUpdate: async () => null,
  onRequestAppUpdate: noop, onSelectTab: noop, onClose: noop,
};

test("the collapsed prompt lines setting saves and applies the chosen line count", async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({});
  t.after(() => {
    cleanup();
    globalThis.fetch = originalFetch;
    localStorage.removeItem("omp-web:user-prompt-collapsed-lines");
    document.documentElement.style.removeProperty("--user-bubble-collapsed-lines");
  });
  const { container } = render(createElement(SettingsConfig, settingsProps));
  await settle();
  const input = within(container).getByRole("spinbutton", { name: "Collapsed User Prompt Lines" });
  assert.equal(input.value, "1");
  fireEvent.change(input, { target: { value: "12" } });
  await act(async () => {});
  assert.equal(localStorage.getItem("omp-web:user-prompt-collapsed-lines"), "12");
  assert.equal(document.documentElement.style.getPropertyValue("--user-bubble-collapsed-lines"), "12");
});
