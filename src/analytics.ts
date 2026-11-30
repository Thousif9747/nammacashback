type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};
export function event(name: string, parameters: Record<string, string> = {}) {
  if (typeof window !== "undefined")
    (window as AnalyticsWindow).gtag?.("event", name, parameters);
}
export function analytics() {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!/^G-[A-Z0-9]+$/.test(id || "")) return;
  const w = window as AnalyticsWindow;
  w.dataLayer = [];
  w.gtag = function () {
    w.dataLayer?.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id, { send_page_view: false });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(tag);
}
