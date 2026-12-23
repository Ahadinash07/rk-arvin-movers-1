import { makeHelpers, pathFor, telLink, waLink } from "@/lib/site";
import type { Lang } from "@/lib/schema";
import { load } from "./load";

export async function NotFoundBody({ lang }: { lang: Lang }) {
  const { content } = await load(false);
  const h = makeHelpers(content, lang);
  const home = content.pages.find((p) => p.kind === "home");
  const homeHref = home ? pathFor(lang, home) : lang === "ms" ? "/ms/" : "/";
  return (
    <div className="wrap section min-h-[60vh]">
      <p className="eyebrow">404</p>
      <h1 className="h1">{h.ui("notFoundTitle")}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">{h.ui("notFoundText")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={homeHref} className="btn btn-dark">{h.ui("backHome")}</a>
        <a href={telLink(content.settings)} className="btn btn-primary" data-track="phone_click">{h.ui("callUs")}</a>
        <a href={waLink(content.settings, h.ui("waDefault"))} target="_blank" rel="noopener" className="btn btn-wa" data-track="whatsapp_click">{h.ui("whatsappUs")}</a>
      </div>
    </div>
  );
}
