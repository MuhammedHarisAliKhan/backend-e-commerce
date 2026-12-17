"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HeartIcon } from "./icons";
import type { Marketplace } from "@/lib/marketplaces";

export function SaveButton({
  marketplace,
  listingId,
}: {
  marketplace: Marketplace;
  listingId: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [known, setKnown] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/favorites")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (!active || !payload?.signedIn) return;
        setKnown(true);
        setSaved(
          (payload.favorites ?? []).some(
            (row: { listingId: string }) => row.listingId === listingId,
          ),
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [listingId]);

  const toggle = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;

    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketplace, listingId }),
    });

    if (response.status === 401) {
      router.push(`/login?next=/${marketplace}/${listingId}`);
      return;
    }
    if (!response.ok) return;
    const payload = await response.json();
    setKnown(true);
    setSaved(Boolean(payload.saved));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save listing"}
      title={saved ? "Saved" : "Save this listing"}
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-all duration-200 ${
        saved
          ? "border-chili bg-chili text-paper"
          : "border-ink/15 bg-paper text-ink/45 hover:border-chili hover:text-chili"
      }`}
    >
      <HeartIcon className={`h-4 w-4 ${saved && known ? "fill-current" : ""}`} />
    </button>
  );
}
