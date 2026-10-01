import type { Drink } from "@/lib/store";

export type RankingEntry = {
  nickname: string;
  rank: number;
  /** その人が飲んだ種類（最初に入力された表記）。counted は「その人が一番乗り」なら true */
  kinds: { name: string; counted: boolean }[];
  /** 一番乗りした種類の数（ランキングの点数） */
  score: number;
  totalCups: number;
};

/**
 * 表記ゆれを吸収して同じ種類とみなすためのキー。
 * 全角/半角・大文字/小文字・前後や途中の空白の違いを無視する。
 */
export function normalizeDrinkName(name: string) {
  return name.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

/** 種類ごとに、最初に入力された表記と最初に飲んだ人をまとめる（drinks は時刻順） */
function firstDrinkers(drinks: Drink[]) {
  const kinds = new Map<string, { name: string; firstBy: string }>();
  for (const d of drinks) {
    const key = normalizeDrinkName(d.drinkName);
    if (!kinds.has(key)) kinds.set(key, { name: d.drinkName.trim(), firstBy: d.nickname });
  }
  return kinds;
}

/**
 * 個人ランキング。先に同じ種類を飲んだ人がいる場合、後から飲んだ人の点数には入れない。
 * （全員の点数の合計 = みんなの種類数 になる）
 */
export function buildRanking(drinks: Drink[]): RankingEntry[] {
  const first = firstDrinkers(drinks);
  const byPerson = new Map<string, { kinds: Map<string, string>; totalCups: number }>();

  for (const d of drinks) {
    const person = byPerson.get(d.nickname) ?? { kinds: new Map(), totalCups: 0 };
    const key = normalizeDrinkName(d.drinkName);
    if (!person.kinds.has(key)) person.kinds.set(key, d.drinkName.trim());
    person.totalCups += 1;
    byPerson.set(d.nickname, person);
  }

  const sorted = [...byPerson.entries()]
    .map(([nickname, p]) => {
      const kinds = [...p.kinds.entries()].map(([key, name]) => ({
        name,
        counted: first.get(key)?.firstBy === nickname,
      }));
      return {
        nickname,
        kinds,
        score: kinds.filter((k) => k.counted).length,
        totalCups: p.totalCups,
      };
    })
    .sort((a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname, "ja"));

  // 同じ点数なら同順位（例: 1位, 1位, 3位）
  return sorted.map((entry) => ({
    ...entry,
    rank: sorted.findIndex((e) => e.score === entry.score) + 1,
  }));
}

export type KindHistoryEntry = {
  /** 何番目に登場した種類か（1 始まり） */
  no: number;
  key: string;
  name: string;
  firstAt: number;
  /** 飲んだ人（最初に飲んだ順）と杯数。先頭が一番乗り */
  drinkers: { nickname: string; cups: number }[];
};

/** 種類ごとの履歴を、最初に飲まれた順（No.1 から）で返す（drinks は時刻順） */
export function buildKindHistory(drinks: Drink[]): KindHistoryEntry[] {
  const kinds = new Map<string, KindHistoryEntry>();
  for (const d of drinks) {
    const key = normalizeDrinkName(d.drinkName);
    let kind = kinds.get(key);
    if (!kind) {
      kind = { no: kinds.size + 1, key, name: d.drinkName.trim(), firstAt: d.timestamp, drinkers: [] };
      kinds.set(key, kind);
    }
    const drinker = kind.drinkers.find((x) => x.nickname === d.nickname);
    if (drinker) drinker.cups += 1;
    else kind.drinkers.push({ nickname: d.nickname, cups: 1 });
  }
  return [...kinds.values()];
}
