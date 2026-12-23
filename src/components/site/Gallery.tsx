"use client";

import { useRef, useState } from "react";
import { ArrowRight, X } from "./Icons";

export type Photo = { src: string; small: string; width: number; height: number; alt: string; caption: string };
type Labels = { view: string; close: string; previous: string; next: string };

export function Gallery({ photos, labels }: { photos: Photo[]; labels: Labels }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);
  const current = photos[index] ?? photos[0];
  const control = "inline-flex size-12 items-center justify-center rounded-[4px] bg-white/10 text-white hover:bg-white/25";
  return (
    <>
      <ul className="mt-10 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={i} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}>
            <button type="button" aria-label={`${labels.view}: ${p.alt}`} className="group relative block size-full overflow-hidden rounded-[6px] bg-line" onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
              <img src={i === 0 ? p.src : p.small} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" className="aspect-[4/3] size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              {p.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 to-transparent p-3 pt-8 text-left text-sm text-white">{p.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="m-auto w-[min(96vw,70rem)] max-w-none bg-transparent p-0 backdrop:bg-deep/95" onClick={(e) => e.target === dialog.current && dialog.current?.close()} onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        <div className="flex justify-end pb-2">
          <button type="button" className={control} aria-label={labels.close} onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
        </div>
        {current && <img src={current.src} alt={current.alt} width={current.width} height={current.height} loading="lazy" className="mx-auto max-h-[70dvh] w-auto max-w-full rounded-[6px]" />}
        <div className="flex items-center justify-between gap-3 pt-3 text-white">
          <button type="button" className={control} aria-label={labels.previous} onClick={() => step(-1)}><ArrowRight className="rotate-180" aria-hidden="true" /></button>
          <p className="text-center text-sm">{current?.caption} {index + 1} / {photos.length}</p>
          <button type="button" className={control} aria-label={labels.next} onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
        </div>
      </dialog>
    </>
  );
}
