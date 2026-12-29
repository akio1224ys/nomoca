import { ref, set, push, remove, update, onValue, goOffline, goOnline } from "firebase/database";
import { nanoid } from "nanoid";
import { getDb, isFirebaseConfigured } from "@/lib/firebase";

export type Drink = {
  id: string;
  nickname: string;
  drinkName: string;
  timestamp: number;
};

/** 何を数える飲み会か。kinds: 種類（被りは数えない） / cups: 杯数（1杯ずつすべて数える） */
export type SessionMode = "kinds" | "cups";

export type Session = {
  name: string;
  createdAt: number;
  mode: SessionMode;
  /** みんなで目指す種類の数・杯数（未設定なら null） */
  goal: number | null;
  drinks: Drink[];
  /** 名前を変更された人: 旧名 → 新名（本人の端末を新しい名前に切り替えるため） */
  renamed: Record<string, string>;
  /** 削除された人の名前（本人の端末をニックネーム入力に戻すため） */
  removed: Set<string>;
};

type RawSession = {
  name: string;
  createdAt: number;
  /** 杯数モードを追加する前の飲み会には無い（種類モードとして扱う） */
  mode?: SessionMode;
  goal?: number;
  drinks?: Record<string, Omit<Drink, "id">>;
  renamed?: Record<string, string>;
  removed?: Record<string, true>;
};

// Firebase のキーには . # $ [ ] / が使えないので、名前をエンコードしてキーにする
function nameKey(name: string) {
  return encodeURIComponent(name).replace(/\./g, "%2E");
}

function fromNameKey(key: string) {
  return decodeURIComponent(key);
}

function toSession(raw: RawSession | null): Session | null {
  if (!raw) return null;
  const drinks = Object.entries(raw.drinks ?? {})
    .map(([id, d]) => ({ id, ...d }))
    .sort((a, b) => a.timestamp - b.timestamp);
  const renamed = Object.fromEntries(
    Object.entries(raw.renamed ?? {}).map(([k, v]) => [fromNameKey(k), v]),
  );
  const removed = new Set(Object.keys(raw.removed ?? {}).map(fromNameKey));
  return {
    name: raw.name,
    createdAt: raw.createdAt,
    mode: raw.mode === "cups" ? "cups" : "kinds",
    goal: raw.goal ?? null,
    drinks,
    renamed,
    removed,
  };
}

// ---- デモモード（Firebase 未設定時）: localStorage に保存し、別タブへは storage イベントで反映 ----

const DEMO_PREFIX = "nomoca:demo:";

function demoRead(sessionId: string): RawSession | null {
  try {
    const json = localStorage.getItem(DEMO_PREFIX + sessionId);
    return json ? (JSON.parse(json) as RawSession) : null;
  } catch {
    return null;
  }
}

const demoListeners = new Map<string, Set<() => void>>();

/** デモモード用: Firebase の update() と同じ「パス: 値」形式の変更を適用する（null は削除） */
function demoUpdate(sessionId: string, changes: Record<string, unknown>) {
  const current = demoRead(sessionId);
  if (!current) return;
  const next = structuredClone(current) as Record<string, unknown>;
  for (const [path, value] of Object.entries(changes)) {
    const keys = path.split("/");
    let node = next;
    for (const k of keys.slice(0, -1)) {
      node[k] = (node[k] as Record<string, unknown>) ?? {};
      node = node[k] as Record<string, unknown>;
    }
    const last = keys[keys.length - 1];
    if (value === null) delete node[last];
    else node[last] = value;
  }
  demoWrite(sessionId, next as RawSession);
}

async function applyChanges(sessionId: string, changes: Record<string, unknown>) {
  if (isFirebaseConfigured) {
    await update(ref(getDb(), `sessions/${sessionId}`), changes);
  } else {
    demoUpdate(sessionId, changes);
  }
}

function demoWrite(sessionId: string, data: RawSession | null) {
  if (data) localStorage.setItem(DEMO_PREFIX + sessionId, JSON.stringify(data));
  else localStorage.removeItem(DEMO_PREFIX + sessionId);
  demoListeners.get(sessionId)?.forEach((fn) => fn());
}

// ---- 公開 API ----

export async function createSession(sessionName: string, goal: number, mode: SessionMode) {
  const sessionId = nanoid(8);
  const data = { name: sessionName, createdAt: Date.now(), mode, goal };
  if (isFirebaseConfigured) {
    await set(ref(getDb(), `sessions/${sessionId}`), data);
  } else {
    demoWrite(sessionId, data);
  }
  return sessionId;
}

/** 飲んだお酒を記録し、その記録の ID を返す（取り消しに使う）。杯数モードでは名前の入力は任意で、未入力なら drinkName は空文字 */
export async function addDrink(sessionId: string, nickname: string, drinkName: string) {
  const drink = { nickname, drinkName, timestamp: Date.now() };
  if (isFirebaseConfigured) {
    const newRef = push(ref(getDb(), `sessions/${sessionId}/drinks`));
    await set(newRef, drink);
    return newRef.key!;
  }
  const id = nanoid(12);
  const current = demoRead(sessionId);
  if (current) demoWrite(sessionId, { ...current, drinks: { ...current.drinks, [id]: drink } });
  return id;
}

export async function updateGoal(sessionId: string, goal: number) {
  if (isFirebaseConfigured) {
    await set(ref(getDb(), `sessions/${sessionId}/goal`), goal);
  } else {
    const current = demoRead(sessionId);
    if (!current) return;
    demoWrite(sessionId, { ...current, goal });
  }
}

/** 参加・名前変更の前に、その名前に残っている「変更済み」「削除済み」の印を消す */
export async function claimNickname(sessionId: string, nickname: string) {
  await applyChanges(sessionId, {
    [`renamed/${nameKey(nickname)}`]: null,
    [`removed/${nameKey(nickname)}`]: null,
  });
}

/** 参加者の名前を変える（その人の記録すべての名前を書き換える） */
export async function renameParticipant(
  sessionId: string,
  oldName: string,
  newName: string,
  drinks: Drink[],
) {
  const changes: Record<string, unknown> = {
    [`renamed/${nameKey(newName)}`]: null,
    [`removed/${nameKey(newName)}`]: null,
    [`renamed/${nameKey(oldName)}`]: newName,
  };
  for (const d of drinks) {
    if (d.nickname === oldName) changes[`drinks/${d.id}/nickname`] = newName;
  }
  await applyChanges(sessionId, changes);
}

/** 参加者を削除する（その人の記録をすべて消す） */
export async function removeParticipant(sessionId: string, name: string, drinks: Drink[]) {
  const changes: Record<string, unknown> = {
    [`renamed/${nameKey(name)}`]: null,
    [`removed/${nameKey(name)}`]: true,
  };
  for (const d of drinks) {
    if (d.nickname === name) changes[`drinks/${d.id}`] = null;
  }
  await applyChanges(sessionId, changes);
}

export async function removeDrink(sessionId: string, drinkId: string) {
  if (isFirebaseConfigured) {
    await remove(ref(getDb(), `sessions/${sessionId}/drinks/${drinkId}`));
  } else {
    const current = demoRead(sessionId);
    if (!current?.drinks) return;
    const drinks = { ...current.drinks };
    delete drinks[drinkId];
    demoWrite(sessionId, { ...current, drinks });
  }
}

/** 読み込みがこの時間進まなければ、接続が止まったとみなす */
export const STALLED_AFTER_MS = 4000;

/**
 * Firebase への接続はまれに止まったままになるので、最初のデータが届くまで自動でつなぎ直す。
 * 通信が遅いだけの人の接続を切り続けないよう、間隔は 4秒 → 8秒 → 16秒 → 30秒 と延ばす。
 * 戻り値の関数を呼ぶとやめる
 */
function reconnectUntilStopped() {
  let delay = STALLED_AFTER_MS;
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    timer = setTimeout(() => {
      goOffline(getDb());
      goOnline(getDb());
      delay = Math.min(delay * 2, 30000);
      schedule();
    }, delay);
  };
  schedule();
  return () => clearTimeout(timer);
}

/** セッションの変更を購読する。戻り値の関数を呼ぶと購読をやめる */
export function subscribeSession(
  sessionId: string,
  onChange: (session: Session | null) => void,
): () => void {
  if (isFirebaseConfigured) {
    const stopReconnecting = reconnectUntilStopped();
    const unsubscribe = onValue(ref(getDb(), `sessions/${sessionId}`), (snap) => {
      stopReconnecting();
      onChange(toSession(snap.val()));
    });
    return () => {
      stopReconnecting();
      unsubscribe();
    };
  }

  const emit = () => onChange(toSession(demoRead(sessionId)));
  const onStorage = (e: StorageEvent) => {
    if (e.key === DEMO_PREFIX + sessionId) emit();
  };
  const listeners = demoListeners.get(sessionId) ?? new Set();
  listeners.add(emit);
  demoListeners.set(sessionId, listeners);
  window.addEventListener("storage", onStorage);
  emit();
  return () => {
    listeners.delete(emit);
    window.removeEventListener("storage", onStorage);
  };
}
