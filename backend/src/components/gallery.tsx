"use client";

import { useState } from "react";
import { ListingImage } from "./listing-card";

export function Gallery({ listing }: { listing: { images: string[]; title: string } }) {
  const [active, setActive] = useState(0);
  const images = listing.images ?? [];

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border-2 border-ink bg-ink">
        {images.length ? (
          <img src={images[active]} alt={`${listing.title} — image ${active + 1}`} className="aspect-[16/11] w-full object-cover" />
        ) : (
          <ListingImage listing={{ ...listing, images: [] } as any} className="aspect-[16/11] w-full" />
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{images.map((image, index) => (
          <button key={`${image}-${index}`} type="button" onClick={() => setActive(index)} aria-label={`Show image ${index + 1}`} aria-current={index === active} className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${index === active ? "border-ink opacity-100" : "border-ink/15 opacity-65 hover:opacity-100"}`}><img src={image} alt="" className="h-full w-full object-cover" /></button>
        ))}</div>
      )}
    </div>
  );
}
