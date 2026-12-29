"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CircleAlert,
  Crown,
  GlassWater,
  LoaderCircle,
  RotateCw,
  ScrollText,
  SearchCheck,
  SendHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  UserRound,
  Wine,
} from "lucide-react";
import {
  subscribeSession,
  addDrink,
  removeDrink,
  claimNickname,
  renameParticipant,
  removeParticipant,
  STALLED_AFTER_MS,
  type Drink,
  type Session,
  type SessionMode,
} from "@/lib/store";
import { buildCupRanking, buildRanking, buildKindHistory, normalizeDrinkName, type KindHistoryEntry } from "@/lib/ranking";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { CupForm, CupHistory } from "@/components/CupMode";
import { DemoBanner } from "@/components/DemoBanner";
import { NicknameForm } from "@/components/NicknameForm";
import { EmptyState, Ranking } from "@/components/Ranking";
import { RecorderHeader } from "@/components/RecorderHeader";
import { ShareButton } from "@/components/ShareButton";
import { TeamGoal } from "@/components/TeamGoal";
import { KindHistory } from "@/components/KindHistory";
import { Button, Card, Dialog, IconButton, Snackbar, Tabs, TextField, TopAppBar } from "@/components/ui/m3";

type LoadState = { status: "loading" } | { status: "ready"; session: Session | null };
type Tab = "ranking" | "history" | "mine";
type SnackbarState = { message: string; undoId?: string };

export function SessionView({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [nickname, setNickname] = useLocalStorage(`nomoca:nickname:${sessionId}`);
  const [lastNickname, setLastNickname] = useLocalStorage("nomoca:lastNickname");
  const [justJoined, setJustJoined] = useState(false);
  const [tab, setTab] = useState<Tab>("ranking");
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const closeSnackbar = useCallback(() => setSnackbar(null), []);

  useEffect(() => {
    return subscribeSession(sessionId, (session) => setState({ status: "ready", session }));
  }, [sessionId]);

  // 自分の名前が他の人に変更・削除されたら、この端末の記憶も合わせる
  const session = state.status === "ready" ? state.session : null;
  useEffect(() => {
    if (!session || !nickname) return;
    if (session.removed.has(nickname)) {
      setNickname(null);
      return;
    }
    let name = nickname;
    const seen = new Set<string>();
    while (session.renamed[name] && !seen.has(name)) {
      seen.add(name);
      name = session.renamed[name];
    }
    if (name !== nickname) {
      setNickname(name);
      setLastNickname(name);
    }
  }, [session, nickname, setNickname, setLastNickname]);

  const drinks = useMemo(
    () => (state.status === "ready" ? (state.session?.drinks ?? []) : []),
    [state],
  );
  const mode = session?.mode ?? "kinds";
  const ranking = useMemo(
    () => (mode === "cups" ? buildCupRanking(drinks) : buildRanking(drinks)),
    [drinks, mode],
  );
  const history = useMemo(() => buildKindHistory(drinks), [drinks]);

  if (state.status === "loading" || nickname === undefined) {
    return <LoadingScreen />;
  }

  if (!session) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
        <CircleAlert className="size-12 text-error" aria-hidden />
        <p className="title-large">この飲み会は見つかりませんでした</p>
        <p className="body-medium text-on-surface-variant">URLが正しいか確認してください</p>
        <Link
          href="/"
          className="state-layer inline-flex h-10 items-center rounded-full bg-primary px-6 label-large text-on-primary"
        >
          新しく飲み会をはじめる
        </Link>
      </main>
    );
  }

  const participants = ranking.map((r) => r.nickname);
  const myDrinks = drinks.filter((d) => d.nickname === nickname);

  async function handleJoin(name: string) {
    await claimNickname(sessionId, name);
    setNickname(name);
    setLastNickname(name);
    setJustJoined(true);
  }

  async function handleUndo(id: string) {
    await removeDrink(sessionId, id);
    setSnackbar({ message: "記録を取り消しました" });
  }

  return (
    <>
      <TopAppBar
        leading={
          <Link
            href="/"
            aria-label="トップへ戻る"
            title="トップへ戻る"
            className="state-layer inline-flex size-10 items-center justify-center rounded-full text-on-surface-variant"
          >
            <ArrowLeft className="size-6" aria-hidden />
          </Link>
        }
        title={session.name}
        trailing={
          <ShareButton
            sessionName={session.name}
            mode={mode}
            onCopied={() => setSnackbar({ message: "URLをコピーしました" })}
          />
        }
      />

      <main className="mx-auto w-full max-w-2xl space-y-4 px-4 pt-1 pb-6">
        <p className="px-1 body-medium text-on-surface-variant">
          参加者 {participants.length}人 ・ 合計 {drinks.length}杯
        </p>
        <DemoBanner />
        <TeamGoal sessionId={sessionId} mode={mode} goal={session.goal} count={mode === "cups" ? drinks.length : history.length} />

        {!nickname ? (
          <NicknameForm defaultValue={lastNickname ?? ""} participants={participants} onSubmit={handleJoin} />
        ) : mode === "cups" ? (
          <CupForm
            sessionId={sessionId}
            nickname={nickname}
            cups={myDrinks.length}
            knownNames={history.filter((k) => k.key).map((k) => k.name)}
            onChangeNickname={() => setNickname(null)}
            onAdded={(message, undoId) => setSnackbar({ message, undoId })}
          />
        ) : (
          <DrinkForm
            sessionId={sessionId}
            nickname={nickname}
            history={history}
            autoFocus={justJoined}
            onChangeNickname={() => setNickname(null)}
            onAdded={(message, undoId) => setSnackbar({ message, undoId })}
          />
        )}

        <Card variant="outlined" className="overflow-hidden">
          <Tabs<Tab>
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "ranking", label: "ランキング", icon: Trophy },
              { value: "history", label: "履歴", icon: ScrollText },
              { value: "mine", label: "自分の記録", icon: UserRound },
            ]}
          />
          <div role="tabpanel" className="p-4">
            {tab === "ranking" && (
              <Ranking
                mode={mode}
                ranking={ranking}
                me={nickname}
                onRename={(oldName, newName) => renameParticipant(sessionId, oldName, newName, drinks)}
                onRemove={(name) => removeParticipant(sessionId, name, drinks)}
              />
            )}
            {tab === "history" &&
              (mode === "cups" ? (
                <CupHistory drinks={drinks} me={nickname} />
              ) : (
                <KindHistory history={history} me={nickname} />
              ))}
            {tab === "mine" && (
              <MyDrinks
                mode={mode}
                nickname={nickname}
                drinks={myDrinks}
                history={history}
                onRemove={async (d) => {
                  await removeDrink(sessionId, d.id);
                  setSnackbar({ message: mode === "cups" ? "1杯取り消しました" : `「${d.drinkName}」を取り消しました` });
                }}
              />
            )}
          </div>
        </Card>
      </main>

      {snackbar && (
        <Snackbar
          key={snackbar.message + snackbar.undoId}
          message={snackbar.message}
          actionLabel={snackbar.undoId ? "取り消す" : undefined}
          onAction={snackbar.undoId ? () => handleUndo(snackbar.undoId!) : undefined}
          onClose={closeSnackbar}
        />
      )}
    </>
  );
}

/** 読み込み中の画面。長引いたら、つなぎ直していることの説明と再読み込みボタンを出す */
function LoadingScreen() {
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStalled(true), STALLED_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center text-on-surface-variant">
      <div role="status" className="flex flex-col items-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden />
        <p className="body-medium">
          {stalled ? "時間がかかっています。自動でつなぎ直しています…" : "読み込み中…"}
        </p>
      </div>
      {stalled && (
        <Button variant="tonal" icon={RotateCw} onClick={() => window.location.reload()}>
          再読み込み
        </Button>
      )}
    </main>
  );
}

function DrinkForm({
  sessionId,
  nickname,
  history,
  autoFocus,
  onChangeNickname,
  onAdded,
}: {
  sessionId: string;
  nickname: string;
  history: KindHistoryEntry[];
  autoFocus: boolean;
  onChangeNickname: () => void;
  onAdded: (message: string, undoId: string) => void;
}) {
  const [drinkName, setDrinkName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = drinkName.trim();
    if (!trimmed) return;
    const existing = history.find((k) => k.key === normalizeDrinkName(trimmed));
    setSending(true);
    setError("");
    try {
      const id = await addDrink(sessionId, nickname, trimmed);
      setDrinkName("");
      onAdded(
        existing ? `「${trimmed}」を記録しました` : `一番乗り！ No.${history.length + 1}「${trimmed}」を記録しました`,
        id,
      );
    } catch (err) {
      console.error(err);
      setError("送信に失敗しました。もう一度お試しください。");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card variant="outlined" className="p-5" aria-labelledby="drink-form-heading">
      <RecorderHeader id="drink-form-heading" nickname={nickname} onChangeNickname={onChangeNickname} />

      <form onSubmit={handleSubmit} className="mt-4">
        <TextField
          label="飲んだお酒"
          leadingIcon={Wine}
          value={drinkName}
          onChange={(e) => setDrinkName(e.target.value)}
          maxLength={50}
          list="known-kinds"
          autoFocus={autoFocus}
          enterKeyHint="send"
          error={error || undefined}
          supportingText={!drinkName.trim() ? "例：獺祭、ハイボール（入力すると飲んだかどうか確認できます）" : undefined}
          trailing={
            <IconButton
              type="submit"
              variant="filled"
              icon={SendHorizontal}
              label="記録する"
              disabled={!drinkName.trim() || sending}
            />
          }
        />
        <datalist id="known-kinds">
          {history.map((k) => (
            <option key={k.key} value={k.name} />
          ))}
        </datalist>
        <div aria-live="polite">
          {drinkName.trim() && <DrinkCheck history={history} drinkName={drinkName} nickname={nickname} />}
        </div>
      </form>
    </Card>
  );
}

/** 入力中のお酒が、すでに飲まれているかを表示する */
function DrinkCheck({
  history,
  drinkName,
  nickname,
}: {
  history: KindHistoryEntry[];
  drinkName: string;
  nickname: string;
}) {
  const kind = history.find((k) => k.key === normalizeDrinkName(drinkName));

  if (!kind) {
    return (
      <div className="mt-3 flex items-start gap-3 rounded-md bg-tertiary-container px-4 py-3 text-on-tertiary-container">
        <Sparkles className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="body-medium">
          <span className="title-small">まだ誰も飲んでいません</span>
          <br />
          今飲めば一番乗り（No.{history.length + 1}）
        </p>
      </div>
    );
  }

  const first = kind.drinkers[0].nickname;
  const mine = kind.drinkers.some((d) => d.nickname === nickname);
  return (
    <div className="mt-3 flex items-start gap-3 rounded-md bg-secondary-container px-4 py-3 text-on-secondary-container">
      <SearchCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p className="body-medium">
        <span className="title-small">
          No.{kind.no}「{kind.name}」は{first === nickname ? "あなた" : `${first}さん`}が一番乗り済み
        </span>
        {mine && first !== nickname && "（あなたも飲みました）"}
        <br />
        飲んだ人：{kind.drinkers.map((d) => d.nickname).join("、")}
        <br />
        <span className="body-small opacity-80">追加しても種類は増えません</span>
      </p>
    </div>
  );
}

function MyDrinks({
  mode,
  nickname,
  drinks,
  history,
  onRemove,
}: {
  mode: SessionMode;
  nickname: string | null;
  drinks: Drink[];
  history: KindHistoryEntry[];
  onRemove: (drink: Drink) => Promise<void>;
}) {
  const [removing, setRemoving] = useState<Drink | null>(null);

  if (!nickname) return <EmptyState icon={UserRound} text="参加すると、自分の記録がここに表示されます" />;
  if (drinks.length === 0) return <EmptyState icon={GlassWater} text="まだ記録がありません" />;

  // 杯数モードには「一番乗り」がないので、常に空にする
  const firsts = new Set(
    mode === "cups" ? [] : history.filter((k) => k.drinkers[0].nickname === nickname).map((k) => k.key),
  );
  const labelOf = (d: Drink) =>
    mode === "cups"
      ? `${drinks.findIndex((x) => x.id === d.id) + 1}杯目${d.drinkName && `：${d.drinkName}`}`
      : d.drinkName;

  return (
    <>
      <p className="px-1 body-small text-on-surface-variant">
        {drinks.length}杯{mode === "kinds" && ` ・ 一番乗り ${firsts.size}種類`}
      </p>
      <ul className="mt-2 divide-y divide-outline-variant">
        {[...drinks].reverse().map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-2 pl-1">
            {firsts.has(normalizeDrinkName(d.drinkName)) ? (
              <Crown className="size-5 shrink-0 text-primary" aria-label="一番乗り" />
            ) : (
              <GlassWater className="size-5 shrink-0 text-on-surface-variant" aria-hidden />
            )}
            <span className="min-w-0 flex-1 break-words body-large">{labelOf(d)}</span>
            <span className="shrink-0 label-medium text-on-surface-variant">
              {new Date(d.timestamp).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <IconButton icon={Trash2} label={`${labelOf(d)}を取り消す`} onClick={() => setRemoving(d)} />
          </li>
        ))}
      </ul>

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        icon={Trash2}
        title="記録を取り消しますか？"
        actions={
          <>
            <Button variant="text" onClick={() => setRemoving(null)}>
              キャンセル
            </Button>
            <Button
              variant="text"
              onClick={async () => {
                if (removing) await onRemove(removing);
                setRemoving(null);
              }}
            >
              取り消す
            </Button>
          </>
        }
      >
        「{removing && labelOf(removing)}」の記録を取り消します。
      </Dialog>
    </>
  );
}
