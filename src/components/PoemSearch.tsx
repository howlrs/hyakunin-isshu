'use client';

import { useState } from 'react';
import { ERA_LABELS, KIMARI_LABELS, THEME_LABELS } from '@/data/types';
import { searchPoems, type PoemSearchEntry } from '@/lib/search';

interface Props {
  entries: PoemSearchEntry[];
  listId: string;
}

const FILTERS = [
  { key: 'kimari', label: '決まり字', options: Object.entries(KIMARI_LABELS) },
  { key: 'theme', label: 'テーマ', options: Object.entries(THEME_LABELS) },
  { key: 'era', label: '時代', options: Object.entries(ERA_LABELS) },
] as const;

type Conditions = { query: string } & Record<(typeof FILTERS)[number]['key'], string>;

const EMPTY: Conditions = { query: '', kimari: '', theme: '', era: '' };

/**
 * サーバーで描画済みの一覧を、検索語と分類で絞り込む（すべて AND）。
 * 分類は各項目の data-kimari / data-theme / data-era（空白区切り）を見る。
 */
export function PoemSearch({ entries, listId }: Props) {
  const [conditions, setConditions] = useState(EMPTY);
  const [resultCount, setResultCount] = useState(entries.length);
  const isFiltered = Object.values(conditions).some((value) => value !== '');

  const apply = (next: Conditions) => {
    const matchingIds = new Set(searchPoems(entries, next.query));
    const items =
      document.getElementById(listId)?.querySelectorAll<HTMLElement>('[data-poem-id]') ?? [];
    let count = 0;

    for (const item of items) {
      const matches =
        matchingIds.has(Number(item.dataset.poemId)) &&
        FILTERS.every(
          ({ key }) => !next[key] || (item.dataset[key] ?? '').split(' ').includes(next[key]),
        );
      item.hidden = !matches;
      if (matches) count += 1;
    }

    setConditions(next);
    setResultCount(count);
  };

  return (
    <div className="mb-6 rounded-lg border border-koshoku/30 bg-washi p-4">
      <label htmlFor="poem-search" className="font-sans text-sm font-bold text-sumi">
        歌を検索
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="poem-search"
          type="search"
          value={conditions.query}
          onChange={(event) => apply({ ...conditions, query: event.target.value })}
          placeholder="番号・歌・作者・決まり字"
          className="min-w-0 flex-1 rounded border border-koshoku/40 bg-white px-3 py-2 font-sans text-base text-sumi placeholder:text-koshoku"
        />
        <button
          type="button"
          onClick={() => apply(EMPTY)}
          disabled={!isFiltered}
          className="shrink-0 rounded border border-koshoku/40 px-4 py-2 font-sans text-sm text-sumi transition hover:border-shu hover:text-shu disabled:cursor-not-allowed disabled:opacity-40"
        >
          クリア
        </button>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {FILTERS.map(({ key, label, options }) => (
          <label key={key} className="flex items-center gap-2 font-sans text-sm text-sumi">
            <span className="w-16 shrink-0 sm:w-auto">{label}</span>
            <select
              // ブラウザが前回の選択だけを復元し、一覧の状態とずれるのを防ぐ
              autoComplete="off"
              value={conditions[key]}
              onChange={(event) => apply({ ...conditions, [key]: event.target.value })}
              className="min-w-0 flex-1 rounded border border-koshoku/40 bg-white px-2 py-2 font-sans text-base text-sumi"
            >
              <option value="">すべて</option>
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p className="mt-3 font-sans text-sm text-koshoku" role="status" aria-live="polite">
        {resultCount > 0
          ? `${resultCount}首${isFiltered ? '見つかりました' : 'を表示しています'}`
          : '該当する歌はありません'}
      </p>
    </div>
  );
}
