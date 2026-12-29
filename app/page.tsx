"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Beer, CirclePlus, Crown, PartyPopper, PenLine, Share2, Target, Trophy, type LucideIcon } from "lucide-react";
import { createSession, type SessionMode } from "@/lib/store";
import { DemoBanner } from "@/components/DemoBanner";
import { GoalFields, isValidGoal } from "@/components/TeamGoal";
import { Button, Card, SegmentedButtons, TextField, TopAppBar } from "@/components/ui/m3";

type Step = { icon: LucideIcon; title: string; text: string };

const KIND_STEPS: Step[] = [
  { icon: Target, title: "目標を決めて開始", text: "飲み会の名前と、みんなで目指す種類の数を決めます" },
  { icon: Share2, title: "URLを共有", text: "発行されたURLを参加者に送ります（LINEなど）" },
  { icon: PenLine, title: "飲んだお酒を記録", text: "各自のスマホで入力。飲んだかどうかもすぐ確認できます" },
  { icon: Crown, title: "一番乗りを狙う", text: "先に飲んだ人だけが種類を獲得。他の人と同じ種類は増えません" },
  { icon: Trophy, title: "目標クリア！", text: "全員の種類を合わせて目標達成をめざします" },
];

const CUP_STEPS: Step[] = [
  { icon: Target, title: "目標を決めて開始", text: "飲み会の名前と、全員の合計で目指す杯数を決めます" },
  { icon: Share2, title: "URLを共有", text: "発行されたURLを参加者に送ります（LINEなど）" },
  { icon: CirclePlus, title: "ボタンで1杯ずつ記録", text: "各自のスマホでボタンを押すだけ。お酒の名前も残せます（任意）" },
  { icon: Trophy, title: "ランキングを見る", text: "被りは関係なく、飲んだ杯数がそのまま順位になります" },
];

const MODES: Record<
  SessionMode,
  { headline: [string, string]; lead: [string, string]; description: string; steps: Step[] }
> = {
  kinds: {
    headline: ["みんなで目指せ、", "いろんな種類。"],
    lead: ["飲んだお酒の種類を記録して、目標クリアをめざそう。", "一番乗りの数を競う個人ランキングも。"],
    description: "お酒の種類を数えます。他の人と被った種類は増えません",
    steps: KIND_STEPS,
  },
  cups: {
    headline: ["みんなで数えよう、", "今日の杯数。"],
    lead: ["ボタンを押すだけで、飲んだ杯数を記録。", "全員の合計も、個人ランキングもすぐわかる。"],
    description: "杯数だけを数えます。被りに関係なく1杯は1杯です",
    steps: CUP_STEPS,
  },
};

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mode, setMode] = useState<SessionMode>("kinds");
  const [goal, setGoal] = useState("50");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = name.trim() !== "" && isValidGoal(goal);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setCreating(true);
    setError("");
    try {
      const id = await createSession(name.trim(), Number(goal), mode);
      router.push(`/session/${id}`);
    } catch (err) {
      console.error(err);
      setError("作成に失敗しました。通信状況を確認してもう一度お試しください。");
      setCreating(false);
    }
  }

  return (
    <>
      <TopAppBar
        centered
        leading={<Beer className="size-6 text-primary" aria-hidden />}
        title={
          <>
            nomoca<span className="ml-2 body-medium text-on-surface-variant">ノモカ</span>
          </>
        }
      />

      <main className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-2 pb-6">
        <DemoBanner />

        <div className="px-2 pt-4 text-center">
          <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
            <Beer className="size-10" aria-hidden />
          </div>
          <p className="headline-medium">
            {MODES[mode].headline[0]}
            <br />
            {MODES[mode].headline[1]}
          </p>
          <p className="mt-3 body-medium text-on-surface-variant">
            {MODES[mode].lead[0]}
            <br />
            {MODES[mode].lead[1]}
          </p>
        </div>

        <Card variant="outlined" className="p-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="title-medium">飲み会をはじめる</h2>
            <div>
              <SegmentedButtons<SessionMode>
                label="数えるもの"
                options={[
                  { value: "kinds", label: "種類を数える" },
                  { value: "cups", label: "杯数を数える" },
                ]}
                value={mode}
                onChange={setMode}
              />
              <p className="mt-2 px-1 body-small text-on-surface-variant" aria-live="polite">
                {MODES[mode].description}
              </p>
            </div>
            <TextField
              label="飲み会の名前"
              leadingIcon={PartyPopper}
              supportingText="例：金曜日の新宿飲み"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              required
            />
            <GoalFields mode={mode} value={goal} onChange={setGoal} />
            <Button type="submit" variant="filled" icon={Beer} disabled={!canSubmit || creating} className="w-full">
              {creating ? "準備中…" : "はじめる"}
            </Button>
            {error && <p className="body-small text-error">{error}</p>}
          </form>
        </Card>

        <Card variant="filled" className="py-2">
          <h2 className="px-4 pt-3 pb-1 title-medium">使い方</h2>
          <ol>
            {MODES[mode].steps.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 px-4 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="title-small">{title}</p>
                  <p className="body-medium text-on-surface-variant">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </main>
    </>
  );
}
