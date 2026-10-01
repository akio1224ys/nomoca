"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Beer, Crown, PartyPopper, PenLine, Share2, Target, Trophy, type LucideIcon } from "lucide-react";
import { createSession } from "@/lib/store";
import { DemoBanner } from "@/components/DemoBanner";
import { GoalFields, isValidGoal } from "@/components/TeamGoal";
import { Button, Card, TextField, TopAppBar } from "@/components/ui/m3";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Target, title: "目標を決めて開始", text: "飲み会の名前と、みんなで目指す種類の数を決めます" },
  { icon: Share2, title: "URLを共有", text: "発行されたURLを参加者に送ります（LINEなど）" },
  { icon: PenLine, title: "飲んだお酒を記録", text: "各自のスマホで入力。飲んだかどうかもすぐ確認できます" },
  { icon: Crown, title: "一番乗りを狙う", text: "先に飲んだ人だけが種類を獲得。他の人と同じ種類は増えません" },
  { icon: Trophy, title: "目標クリア！", text: "全員の種類を合わせて目標達成をめざします" },
];

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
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
      const id = await createSession(name.trim(), Number(goal));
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
            みんなで目指せ、
            <br />
            いろんな種類。
          </p>
          <p className="mt-3 body-medium text-on-surface-variant">
            飲んだお酒の種類を記録して、目標クリアをめざそう。
            <br />
            一番乗りの数を競う個人ランキングも。
          </p>
        </div>

        <Card variant="outlined" className="p-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="title-medium">飲み会をはじめる</h2>
            <TextField
              label="飲み会の名前"
              leadingIcon={PartyPopper}
              supportingText="例：金曜日の新宿飲み"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              required
            />
            <GoalFields value={goal} onChange={setGoal} />
            <Button type="submit" variant="filled" icon={Beer} disabled={!canSubmit || creating} className="w-full">
              {creating ? "準備中…" : "はじめる"}
            </Button>
            {error && <p className="body-small text-error">{error}</p>}
          </form>
        </Card>

        <Card variant="filled" className="py-2">
          <h2 className="px-4 pt-3 pb-1 title-medium">使い方</h2>
          <ol>
            {STEPS.map(({ icon: Icon, title, text }) => (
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
