"use client";

import { useState } from "react";
import { Crown, EllipsisVertical, Trash2, UserPen, Wine } from "lucide-react";
import type { RankingEntry } from "@/lib/ranking";
import type { SessionMode } from "@/lib/store";
import { UNIT } from "@/components/TeamGoal";
import { Button, Chip, Dialog, IconButton, TextField } from "@/components/ui/m3";

const TOP_COLORS = [
  "bg-primary text-on-primary",
  "bg-secondary text-on-secondary",
  "bg-tertiary text-on-tertiary",
];

export function Ranking({
  mode,
  ranking,
  me,
  onRename,
  onRemove,
}: {
  mode: SessionMode;
  ranking: RankingEntry[];
  me: string | null;
  onRename: (oldName: string, newName: string) => Promise<void>;
  onRemove: (name: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState<RankingEntry | null>(null);

  if (ranking.length === 0) {
    return (
      <EmptyState icon={Wine} text="まだ誰も記録していません。最初の1杯を記録しよう！" />
    );
  }

  return (
    <>
      <p className="px-1 body-small text-on-surface-variant">
        {mode === "cups"
          ? "飲んだ杯数で順位が決まります。"
          : "一番乗りした種類の数で順位が決まります。先に飲んだ人がいる種類は数えません。"}
      </p>
      <ol className="mt-3 space-y-3">
        {ranking.map((entry) => {
          const isMe = entry.nickname === me;
          const top = entry.rank <= 3;
          return (
            <li
              key={entry.nickname}
              className={`rounded-md p-4 ${
                isMe ? "bg-secondary-container text-on-secondary-container" : "border border-outline-variant"
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-full title-medium ${
                    top ? TOP_COLORS[entry.rank - 1] : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                  aria-label={`${entry.rank}位`}
                >
                  {entry.rank === 1 ? <Crown className="size-5" aria-hidden /> : entry.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate title-medium">
                    {entry.nickname}
                    {isMe && <span className="ml-1 label-medium text-primary">あなた</span>}
                  </p>
                  <p className="body-medium opacity-70">
                    {entry.rank}位{mode === "kinds" && ` ・ 合計 ${entry.totalCups}杯`}
                  </p>
                </div>
                <p className="shrink-0 text-right">
                  <span key={entry.score} className="animate-count-up headline-medium font-medium">
                    {entry.score}
                  </span>
                  <span className="ml-1 label-medium">{UNIT[mode]}</span>
                </p>
                <IconButton
                  icon={EllipsisVertical}
                  label={`${entry.nickname}さんの名前変更・削除`}
                  onClick={() => setEditing(entry)}
                  className="-mr-2 text-inherit"
                />
              </div>

              {entry.kinds.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${entry.nickname}さんが飲んだ種類`}>
                  {entry.kinds.map((k) => (
                    <li key={k.name} className="max-w-full">
                      <Chip
                        disabled={!k.counted}
                        className={k.counted ? "bg-surface" : "line-through"}
                        title={k.counted ? undefined : "先に飲んだ人がいるので数えません"}
                      >
                        {k.name}
                        {!k.counted && <span className="sr-only">（先に飲んだ人がいるので数えません）</span>}
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      {editing && (
        <ParticipantDialog
          key={editing.nickname}
          entry={editing}
          participants={ranking.map((r) => r.nickname)}
          onClose={() => setEditing(null)}
          onRename={async (newName) => {
            await onRename(editing.nickname, newName);
            setEditing(null);
          }}
          onRemove={async () => {
            await onRemove(editing.nickname);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function ParticipantDialog({
  entry,
  participants,
  onClose,
  onRename,
  onRemove,
}: {
  entry: RankingEntry;
  participants: string[];
  onClose: () => void;
  onRename: (newName: string) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [value, setValue] = useState(entry.nickname);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const trimmed = value.trim();
  const willMerge = trimmed !== entry.nickname && participants.includes(trimmed);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      console.error(err);
      setError("うまくいきませんでした。もう一度お試しください。");
      setBusy(false);
    }
  }

  if (confirmingDelete) {
    return (
      <Dialog
        open
        onClose={onClose}
        icon={Trash2}
        title={`${entry.nickname}さんを削除しますか？`}
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmingDelete(false)} disabled={busy}>
              キャンセル
            </Button>
            <Button variant="text" className="!text-error" onClick={() => run(onRemove)} disabled={busy}>
              削除
            </Button>
          </>
        }
      >
        {entry.nickname}さんの記録（{entry.totalCups}杯）もすべて削除されます。この操作は元に戻せません。
        {error && <p className="mt-2 text-error">{error}</p>}
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      onClose={onClose}
      icon={UserPen}
      title="名前の変更・削除"
      actions={
        <>
          <Button variant="text" icon={Trash2} className="mr-auto !text-error" onClick={() => setConfirmingDelete(true)}>
            削除
          </Button>
          <Button variant="text" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            variant="text"
            onClick={() => run(() => onRename(trimmed))}
            disabled={busy || !trimmed || trimmed === entry.nickname}
          >
            {willMerge ? "まとめる" : "変更"}
          </Button>
        </>
      }
    >
      <TextField
        label="新しい名前"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={20}
        autoFocus
        supportingText={
          willMerge ? `「${trimmed}」さんはすでにいます。2人の記録を1つにまとめます` : "この人の記録すべての名前が変わります"
        }
      />
      {error && <p className="mt-2 text-error">{error}</p>}
    </Dialog>
  );
}

export function EmptyState({ icon: Icon, text }: { icon: typeof Wine; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-on-surface-variant">
      <Icon className="size-10 opacity-60" aria-hidden />
      <p className="body-medium">{text}</p>
    </div>
  );
}
