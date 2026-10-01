"use client";

import { useEffect } from "react";
import Script from "next/script";

/**
 * 広告枠（Google AdSense）。
 * NEXT_PUBLIC_ADSENSE_CLIENT（ca-pub-...）と、枠ごとの NEXT_PUBLIC_ADSENSE_SLOT_<NAME> が
 * 設定されるまでは何も表示しない。
 */
const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
const SLOTS: Record<string, string | undefined> = {
  footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER,
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ slot }: { slot: keyof typeof SLOTS }) {
  const slotId = SLOTS[slot];

  useEffect(() => {
    if (!CLIENT || !slotId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 広告ブロッカーなどで読み込めない場合は何もしない
    }
  }, [slotId]);

  if (!CLIENT || !slotId) return null;

  return (
    <div aria-label="広告" className="overflow-hidden rounded-md">
      <Script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <ins
        className="adsbygoogle block"
        data-ad-client={CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
