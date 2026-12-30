import { expect, test } from "bun:test";
import { GA_SCRIPT } from "../components/analytics.tsx";
import { GA_MEASUREMENT_ID } from "../lib/site-meta.ts";

function visit(hrefs) {
  const window = {};
  const listeners = [];
  const document = { addEventListener: (type, listener) => listeners.push([type, listener]) };
  const scope = new Proxy(window, { has: (_, key) => ["window", "document", "dataLayer"].includes(key), get: (w, key) => ({ window: w, document })[key] ?? w[key] });
  new Function("scope", `with(scope){${GA_SCRIPT}}`)(scope);
  expect(listeners.map(([type]) => type)).toEqual(["click"]);
  for (const href of hrefs) {
    const target = { closest: (selector) => (selector === 'a[href^="mailto:"]' && href?.startsWith("mailto:") ? {} : null) };
    listeners[0][1]({ target });
  }
  return window.dataLayer.map((args) => [...args]);
}

test("a mailto click queues one email_click with no parameters; other clicks queue nothing", () => {
  const load = [["js", expect.any(Date)], ["config", GA_MEASUREMENT_ID]];
  expect(visit([])).toEqual(load);
  expect(visit(["https://github.com/panda850819", "/about/", undefined])).toEqual(load);
  expect(visit(["mailto:someone@example.com"])).toEqual([...load, ["event", "email_click"]]);
});
