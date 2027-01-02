"use client";

import { useState } from "react";
import { PartyPopper, Pencil, Target } from "lucide-react";
import { updateGoal, type SessionMode } from "@/lib/store";
import { Button, Dialog, IconButton, LinearProgress, SegmentedButtons, TextField } from "@/components/ui/m3";

export const GOAL_PRESETS = [30, 50, 100];
export const MAX_GOAL = 9999;

/** 数える単位（種類モードは「種類」、杯数モードは「杯」） */
export const UNIT: Record<SessionMode, string> = { kinds: "種類", cups: "杯" };

export function isValidGoal(value: string) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= MAX_GOAL;
}

export function TeamGoal({
  sessionId,
  mode,
  goal,
  count,
}: {
  sessionId: string;
  mode: SessionMode;
  goal: number | null;
  /** みんなで飲んだ種類の数（杯数モードなら合計杯数） */
  count: number;
}) {
  const [editing, setEditing] = useState(false);
  const remaining = goal === null ? null : Math.max(goal - count, 0);
  const cleared = remaining === 0;

  return (
    <section
      aria-labelledby="team-goal-heading"
      className={`rounded-xl p-5 ${
        cleared ? "bg-tertiary-container text-on-tertiary-container" : "bg-primary-container text-on-primary-container"
      }`}
    >
      <div className="flex items-center gap-2">
        {cleared ? <PartyPopper className="size-5" aria-hidden /> : <Target className="size-5" aria-hidden />}
        <h2 id="team-goal-heading" className="flex-1 title-medium">
          みんなの目標
        </h2>
        <IconButton icon={Pencil} label="目標を変える" onClick={() => setEditing(true)} className="-my-2 -mr-2 text-inherit" />
      </div>

      {goal === null ? (
        <div className="mt-3 space-y-3">
          <p className="body-medium">まだ目標が決まっていません。</p>
          <Button variant="filled" icon={Target} onClick={() => setEditing(true)}>
            目標を決める
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-2" aria-live="polite">
            <span key={count} className="animate-count-up display-medium font-medium">
              {count}
            </span>
            <span className="ml-2 title-large">/ {goal} {UNIT[mode]}</span>
          </p>
          <div className="mt-3">
            <LinearProgress
              value={count}
              max={goal}
              label="目標までの進み具合"
              trackClassName="bg-surface-container-lowest"
            />
          </div>
          <p className="mt-3 title-medium">
            {cleared ? "目標クリア！おめでとう！" : `クリアまであと ${remaining} ${UNIT[mode]}`}
          </p>
          <p className="mt-1 body-small opacity-80">
            {mode === "cups" ? "全員の杯数の合計です" : "他の人と同じ種類は数えません"}
          </p>
        </>
      )}

      <GoalDialog
        key={String(editing)} // 開くたびに入力欄を今の目標で初期化する
        open={editing}
        mode={mode}
        initial={goal ?? 50}
        onClose={() => setEditing(false)}
        onSave={async (next) => {
          await updateGoal(sessionId, next);
          setEditing(false);
        }}
      />
    </section>
  );
}

function GoalDialog({
  open,
  mode,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  mode: SessionMode;
  initial: number;
  onClose: () => void;
  onSave: (goal: number) => Promise<void>;
}) {
  const [value, setValue] = useState(String(initial));
  const [saving, setSaving] = useState(false);
  const valid = isValidGoal(value);

  async function handleSave() {
    if (!valid) return;
    setSaving(true);
    try {
      await onSave(Number(value));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon={Target}
      title="みんなの目標"
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            キャンセル
          </Button>
          <Button variant="text" onClick={handleSave} disabled={!valid || saving}>
            保存
          </Button>
        </>
      }
    >
      <GoalFields mode={mode} value={value} onChange={setValue} />
    </Dialog>
  );
}

/** 目標の数の入力欄＋よく使う数の切り替えボタン（トップ画面と共用） */
export function GoalFields({
  mode,
  value,
  onChange,
}: {
  mode: SessionMode;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <TextField
        label={mode === "cups" ? "目標の杯数（全員の合計）" : "目標の種類数"}
        leadingIcon={Target}
        suffix={UNIT[mode]}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_GOAL}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={value !== "" && !isValidGoal(value) ? `1〜${MAX_GOAL}の数字で入力してください` : undefined}
      />
      <SegmentedButtons
        label="よく使う目標"
        options={GOAL_PRESETS.map((n) => ({ value: String(n), label: `${n}` }))}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
