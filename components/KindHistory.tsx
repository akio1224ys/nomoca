import { Crown, ScrollText } from "lucide-react";
import type { KindHistoryEntry } from "@/lib/ranking";
import { EmptyState } from "@/components/Ranking";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
}

export function KindHistory({ history, me }: { history: KindHistoryEntry[]; me: string | null }) {
  if (history.length === 0) {
    return <EmptyState icon={ScrollText} text="まだ記録がありません。No.1 になるのは誰だ！？" />;
  }

  return (
    <>
      <p className="px-1 body-small text-on-surface-variant">最初に飲まれた順に、No.1 から並んでいます。</p>
      <ol className="mt-2 divide-y divide-outline-variant">
        {history.map((kind) => {
          const [first, ...others] = kind.drinkers;
          return (
            <li key={kind.key} className="flex items-start gap-4 px-1 py-3">
              <span className="flex h-7 min-w-12 shrink-0 items-center justify-center rounded-sm bg-primary-container px-2 label-large text-on-primary-container">
                No.{kind.no}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 break-words title-medium">{kind.name}</p>
                  <span className="shrink-0 label-medium text-on-surface-variant">{formatTime(kind.firstAt)}</span>
                </div>
                <p className="mt-0.5 flex items-center gap-1 body-medium">
                  <Crown className="size-4 text-primary" aria-label="一番乗り" />
                  <span className={first.nickname === me ? "font-medium text-primary" : ""}>{first.nickname}</span>
                  {first.cups > 1 && <span className="text-on-surface-variant">（{first.cups}杯）</span>}
                </p>
                {others.length > 0 && (
                  <p className="mt-0.5 body-small text-on-surface-variant">
                    あとから：
                    {others.map((o) => `${o.nickname}${o.cups > 1 ? `（${o.cups}杯）` : ""}`).join("、")}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
