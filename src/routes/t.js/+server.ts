import { text, type RequestHandler } from '@sveltejs/kit';

const tracker = String.raw`(() => {
  const script = document.currentScript;
  const key = script && script.dataset ? script.dataset.key : "";
  const endpoint = new URL("/e", script ? script.src : window.location.href).toString();
  if (!key || window.__growthosLoaded) return;
  window.__growthosLoaded = true;
  const visitorId = crypto.randomUUID();
  const sessionId = crypto.randomUUID();
  const queue = [];
  const utmKeys = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]);
  const enc = new TextEncoder();
  const safeString = (value, max = 160) => typeof value === "string" && value.length <= max ? value : undefined;
  const hex = (buffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const hash = async (value) => value ? hex(await crypto.subtle.digest("SHA-256", enc.encode(String(value).slice(0, 240)))) : undefined;
  const pageParts = () => {
    const params = new URLSearchParams(window.location.search);
    const out = { page_origin: window.location.origin, page_path: window.location.pathname };
    for (const name of utmKeys) {
      const value = params.get(name);
      if (value && value.length <= 120) out[name] = value;
    }
    return out;
  };
  const deviceType = () => {
    const width = window.innerWidth;
    if (width < 768) return "mobile";
    if (width < 1100) return "tablet";
    return "desktop";
  };
  const base = () => ({ ...pageParts(), visitor_id: visitorId, session_id: sessionId, timestamp: new Date().toISOString(), device_type: deviceType() });
  const selectorSeed = (el) => {
    if (!el || !el.tagName) return "";
    const parts = [el.tagName.toLowerCase()];
    if (el.id) parts.push("#" + el.id);
    const name = el.getAttribute("name");
    if (name) parts.push("[name]");
    const type = el.getAttribute("type");
    if (type) parts.push("[type=" + type + "]");
    return parts.join("");
  };
  const elementData = async (el) => ({
    element_tag: safeString(el && el.tagName ? el.tagName.toLowerCase() : ""),
    element_role: safeString(el && el.getAttribute ? el.getAttribute("role") || "" : ""),
    element_id_hash: await hash(el && el.id ? el.id : ""),
    element_name_hash: await hash(el && el.getAttribute ? el.getAttribute("name") || "" : ""),
    element_selector_hash: await hash(selectorSeed(el))
  });
  const formData = async (form) => ({
    form_id_hash: await hash(form && form.id ? form.id : ""),
    form_name_hash: await hash(form && form.getAttribute ? form.getAttribute("name") || "" : "")
  });
  const fieldData = async (field) => ({
    field_name_hash: await hash(field && field.getAttribute ? field.getAttribute("name") || field.id || "" : ""),
    field_type: safeString(field && field.getAttribute ? field.getAttribute("type") || field.tagName.toLowerCase() : "", 60)
  });
  const enqueue = (event) => {
    queue.push(event);
    if (queue.length >= 5 || event.event_type === "submit_attempt") flush();
  };
  const flush = () => {
    if (!queue.length) return;
    const events = queue.splice(0, queue.length);
    const body = JSON.stringify({ key, events });
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true, credentials: "omit" }).catch(() => {});
  };
  const track = async (event_type, payload = {}) => {
    const allowed = ["page_view", "cta_click", "form_view", "form_start", "field_focus", "submit_attempt", "conversion", "custom_event"];
    if (!allowed.includes(event_type)) return;
    const event = { ...base(), event_type };
    if (payload.name && String(payload.name).length <= 80) event.custom_event_name = String(payload.name);
    enqueue(event);
  };
  const pageView = () => track("page_view");
  const emitForms = () => document.querySelectorAll("form").forEach(async (form) => enqueue({ ...base(), event_type: "form_view", ...(await formData(form)) }));
  document.addEventListener("click", async (event) => {
    const target = event.target && event.target.closest ? event.target.closest('a,button,input[type="submit"],[role="button"],[data-growthos-cta]') : null;
    if (!target) return;
    enqueue({ ...base(), event_type: "cta_click", ...(await elementData(target)) });
  }, { capture: true, passive: true });
  document.addEventListener("focusin", async (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    const form = target.closest("form");
    if (!form) return;
    if (!form.dataset.growthosStarted) {
      form.dataset.growthosStarted = "1";
      enqueue({ ...base(), event_type: "form_start", ...(await formData(form)) });
    }
    enqueue({ ...base(), event_type: "field_focus", ...(await formData(form)), ...(await fieldData(target)) });
  }, { capture: true });
  document.addEventListener("submit", async (event) => {
    const form = event.target;
    enqueue({ ...base(), event_type: "submit_attempt", ...(await formData(form)) });
  }, { capture: true });
  const wrapHistory = (name) => {
    const original = history[name];
    history[name] = function patchedHistory() {
      const result = original.apply(this, arguments);
      queueMicrotask(pageView);
      return result;
    };
  };
  wrapHistory("pushState");
  wrapHistory("replaceState");
  addEventListener("popstate", pageView);
  addEventListener("pagehide", flush);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  window.growthos = { track };
  pageView();
  emitForms();
  setInterval(flush, 5000);
})();`;

export const GET: RequestHandler = async () =>
	text(tracker, {
		headers: {
			'Content-Type': 'application/javascript; charset=utf-8',
			'Cache-Control': 'public, max-age=60'
		}
	});
