"use client";

import { useState } from "react";
import { CirclePlus, ScrollText, Wine } from "lucide-react";
import { addDrink, type Drink } from "@/lib/store";
import { EmptyState } from "@/components/Ranking";
import { RecorderHeader } from "@/components/RecorderHeader";
import { Button, Card, TextField } from "@/components/ui/m3";

/** 杯数モードの記録フォーム。ボタンを押すたびに1杯増える（お酒の名前は任意） */
export function CupForm({
  sessionId,
  nickname,
  cups,
  knownNames,
  onChangeNickname,
  onAdded,
}: {
  sessionId: string;
  nickname: string;
  /** 自分がこれまでに飲んだ杯数 */
  cups: number;
  /** これまでに記録されたお酒の名前（入力候補に出す） */
  knownNames: string[];
  onChangeNickname: () => void;
  onAdded: (message: string, undoId: string) => void;
}) {
  const [drinkName, setDrinkName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const trimmed = drinkName.trim();
    setSending(true);
    setError("");
    try {
      const id = await addDrink(sessionId, nickname, trimmed);
      setDrinkName("");
      onAdded(`${cups + 1}杯目${trimmed && `「${trimmed}」`}を記録しました`, id);
    } catch (err) {
      console.error(err);
      setError("送信に失敗しました。もう一度お試しください。");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card variant="outlined" className="p-5" aria-labelledby="cup-form-heading">
      <RecorderHeader id="cup-form-heading" nickname={nickname} onChangeNickname={onChangeNickname} />
      <p className="mt-4 text-center" aria-live="polite">
        <span className="body-medium text-on-surface-variant">あなたの杯数</span>
        <br />
        <span key={cups} className="inline-block animate-count-up display-medium font-medium">
          {cups}
        </span>
        <span className="ml-1 title-large">杯</span>
      </p>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <TextField
          label="お酒の名前（任意）"
          leadingIcon={Wine}
          supportingText="空のままでも記録できます"
          value={drinkName}
          onChange={(e) => setDrinkName(e.target.value)}
          maxLength={50}
          list="known-cup-names"
          enterKeyHint="send"
        />
        <datalist id="known-cup-names">
          {knownNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <Button type="submit" icon={CirclePlus} disabled={sending} className="h-14 w-full">
          1杯追加する
        </Button>
        {error && <p className="body-small text-error">{error}</p>}
      </form>
    </Card>
  );
}

/** 杯数モードの履歴。新しい順に「全体で何杯目を誰が飲んだか」を並べる（drinks は時刻順） */
export function CupHistory({ drinks, me }: { drinks: Drink[]; me: string | null }) {
  if (drinks.length === 0) return <EmptyState icon={ScrollText} text="まだ記録がありません" />;

  return (
    <>
      <p className="px-1 body-small text-on-surface-variant">新しい順に並んでいます。番号は全員合わせて何杯目かです。</p>
      <ol className="mt-2 divide-y divide-outline-variant">
        {drinks
          .map((d, i) => (
            <li key={d.id} className="flex items-center gap-4 px-1 py-3">
              <span className="flex h-7 min-w-16 shrink-0 items-center justify-center rounded-sm bg-primary-container px-2 label-large text-on-primary-container">
                {i + 1}杯目
              </span>
              <div className="min-w-0 flex-1">
                <p className={`truncate body-large ${d.nickname === me ? "font-medium text-primary" : ""}`}>
                  {d.nickname}
                </p>
                {d.drinkName && <p className="break-words body-medium text-on-surface-variant">{d.drinkName}</p>}
              </div>
              <span className="shrink-0 label-medium text-on-surface-variant">
                {new Date(d.timestamp).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </li>
          ))
          .reverse()}
      </ol>
    </>
  );
}
