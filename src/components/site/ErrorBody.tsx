"use client";

import { usePathname } from "next/navigation";

export function ErrorBody({ reset }: { reset: () => void }) {
  const ms = usePathname().startsWith("/ms");
  return (
    <div className="wrap section min-h-[60vh]">
      <h1 className="h1">{ms ? "Berlaku ralat" : "Something went wrong"}</h1>
      <p className="mt-4 text-lg text-muted">{ms ? "Sila cuba lagi, atau telefon kami." : "Please try again, or call us."}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn btn-dark" onClick={reset}>{ms ? "Cuba lagi" : "Try again"}</button>
        <a href="tel:+60122633148" className="btn btn-primary">{ms ? "Telefon Kami" : "Call Us"}</a>
        <a href="https://wa.me/60122633148" target="_blank" rel="noopener" className="btn btn-wa">{ms ? "WhatsApp Kami" : "WhatsApp Us"}</a>
      </div>
    </div>
  );
}
