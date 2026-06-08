export function trackerSource() {
	return String.raw`(() => {
  const script = document.currentScript;
  const key = script && script.dataset ? script.dataset.yybcKey : "";
  const endpoint = new URL("/ingest/v1/events", script ? script.src : window.location.href).toString();
  if (!key || window.__yybcGrowthOsLoaded) return;
  window.__yybcGrowthOsLoaded = true;

  const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];
  const visitorId = crypto.randomUUID();
  const sessionId = crypto.randomUUID();
  const queue = [];
  const seenForms = new WeakSet();

  const safeId = (value, max = 120) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed && trimmed.length <= max && /^[a-z0-9_.:-]+$/i.test(trimmed) ? trimmed : undefined;
  };
  const pathOnly = (value) => {
    if (!value || typeof value !== "string") return undefined;
    try { return new URL(value, window.location.origin).pathname || "/"; } catch { return undefined; }
  };
  const urlParts = () => {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    for (const name of utmKeys) {
      const value = params.get(name);
      if (value && value.length <= 120) utm[name] = value;
    }
    return { origin: window.location.origin, path: window.location.pathname || "/", utm };
  };
  const referrerParts = () => {
    if (!document.referrer) return undefined;
    try {
      const url = new URL(document.referrer);
      return { origin: url.origin, path: url.pathname || "/" };
    } catch {
      return undefined;
    }
  };
  const base = (type) => ({
    type,
    trackingKey: key,
    eventId: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    visitorId,
    sessionId,
    url: urlParts(),
    referrer: referrerParts()
  });
  const flush = () => {
    if (!queue.length) return;
    const events = queue.splice(0, queue.length);
    const body = JSON.stringify({ events });
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit"
    }).catch(() => {});
  };
  const enqueue = (event) => {
    queue.push(event);
    if (queue.length >= 5 || event.type === "form_submit_attempt" || event.type === "conversion") flush();
  };
  const ctaData = (element) => {
    const ctaId = safeId(element.getAttribute("data-yybc-cta-id") || element.getAttribute("data-yybc-cta"));
    const hrefPath = pathOnly(element.getAttribute("href") || element.getAttribute("formaction"));
    return {
      ctaId,
      tagName: safeId(element.tagName ? element.tagName.toLowerCase() : "", 40),
      hrefPath
    };
  };
  const formData = (form) => ({
    formId: safeId(form.getAttribute("data-yybc-form-id") || form.id) || pathOnly(form.getAttribute("action")) || "form",
    actionPath: pathOnly(form.getAttribute("action"))
  });
  const track = (type, data = {}) => {
    const allowed = ["page_view", "cta_click", "form_start", "form_submit_attempt", "conversion"];
    if (!allowed.includes(type)) return;
    const event = base(type);
    if (type === "conversion") event.data = { conversionId: safeId(data.conversionId) };
    enqueue(event);
  };

  document.addEventListener("click", (event) => {
    const target = event.target && event.target.closest
      ? event.target.closest("a,button,input[type=submit],[role=button],[data-yybc-cta],[data-yybc-cta-id]")
      : null;
    if (!target) return;
    enqueue({ ...base("cta_click"), data: ctaData(target) });
  }, { capture: true, passive: true });

  document.addEventListener("focusin", (event) => {
    const target = event.target;
    const form = target && target.closest ? target.closest("form") : null;
    if (!form || seenForms.has(form)) return;
    seenForms.add(form);
    enqueue({ ...base("form_start"), data: formData(form) });
  }, { capture: true });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!form || !form.tagName || form.tagName.toLowerCase() !== "form") return;
    enqueue({ ...base("form_submit_attempt"), data: formData(form) });
  }, { capture: true });

  const pageView = () => enqueue(base("page_view"));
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
  window.yybc = { track };
  pageView();
  setInterval(flush, 10000);
})();`;
}
