"use client";

import { Share2 } from "lucide-react";
import type { SessionMode } from "@/lib/store";
import { IconButton } from "@/components/ui/m3";

export function ShareButton({
  sessionName,
  mode,
  onCopied,
}: {
  sessionName: string;
  mode: SessionMode;
  onCopied: () => void;
}) {
  async function handleShare() {
    const url = window.location.href;
    // スマホなら OS の共有メニュー（LINE など）を開く
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${sessionName} | nomoca`,
          text: mode === "cups" ? "飲んだ杯数を記録しよう" : "飲んだお酒の種類を記録しよう",
          url,
        });
        return;
      } catch {
        // キャンセル時などはコピーにフォールバック
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      onCopied();
    } catch {
      prompt("このURLをコピーして共有してください", url);
    }
  }

  return <IconButton icon={Share2} label="参加者にURLを共有" onClick={handleShare} />;
}
