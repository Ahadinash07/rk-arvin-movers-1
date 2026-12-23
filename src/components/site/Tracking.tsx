"use client";

import { useEffect } from "react";

export type TrackingIds = { gtmId: string; ga4Id: string; adsId: string; adsLabel: string; metaPixelId: string };

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...a: unknown[]) => void; push?: unknown };
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

function addScript(src: string, nonce: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  s.nonce = nonce;
  document.head.appendChild(s);
}

function initGoogle(ids: TrackingIds, nonce: string) {
  if (window.gtag || !(ids.gtmId || ids.ga4Id || ids.adsId)) return;
  window.dataLayer = window.dataLayer || [];
  // gtag must push the arguments object itself.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  if (ids.gtmId) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${ids.gtmId}`, nonce);
  }
  if (ids.ga4Id || ids.adsId) {
    addScript(`https://www.googletagmanager.com/gtag/js?id=${ids.ga4Id || ids.adsId}`, nonce);
    window.gtag("js", new Date());
    if (ids.ga4Id) window.gtag("config", ids.ga4Id);
    if (ids.adsId) window.gtag("config", ids.adsId);
  }
}

function initMeta(ids: TrackingIds, nonce: string) {
  if (!ids.metaPixelId || window.fbq) return;
  const fbq: Fbq = (...args: unknown[]) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue!.push(args));
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = window._fbq = fbq;
  addScript("https://connect.facebook.net/en_US/fbevents.js", nonce);
  fbq("init", ids.metaPixelId);
  fbq("track", "PageView");
}

/** Loads the configured tags and reports call and WhatsApp clicks. */
export function Tracking({ ids, nonce }: { ids: TrackingIds; nonce: string }) {
  useEffect(() => {
    initGoogle(ids, nonce);
    initMeta(ids, nonce);
  }, [ids, nonce]);

  useEffect(() => {
    const send = (event: string, data: Record<string, string>) => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event, ...data });
      window.gtag?.("event", event, data);
      window.fbq?.("trackCustom", event, data);
    };
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-track]");
      if (!el) return;
      const name = el.dataset.track!;
      const data = { page: window.location.pathname, ...(el.dataset.item ? { item: el.dataset.item } : {}) };
      send(name, data);
      // Vehicle and service buttons open WhatsApp, so they also count as WhatsApp clicks.
      if (name === "vehicle_enquiry" || name === "service_enquiry") send("whatsapp_click", data);
      // Call buttons on those cards say which vehicle or service was chosen.
      if (name === "phone_click" && el.dataset.item) send("card_call_click", data);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  return null;
}
