import type { Poem } from '@/data/types';

export interface PoemSearchEntry {
  id: number;
  text: string;
}

export type SearchablePoem = Pick<
  Poem,
  'id' | 'kamiNoKu' | 'shimoNoKu' | 'kamiKana' | 'shimoKana' | 'author' | 'authorReading'
>;

/** 表記ゆれ（全角半角・大文字小文字・カタカナ・空白や句読点の有無）を揃える。 */
export function normalizeSearchQuery(value: string): string {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase('ja')
    .replace(/[\s、。]/g, '')
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

/** 決まり字は読みの先頭そのものなので、読みを含めれば検索できる。 */
export function createSearchEntry(poem: SearchablePoem): PoemSearchEntry {
  return {
    id: poem.id,
    text: [
      poem.kamiNoKu + poem.shimoNoKu,
      poem.kamiKana + poem.shimoKana,
      poem.author,
      poem.authorReading,
    ]
      .map(normalizeSearchQuery)
      .join('\n'),
  };
}

export function searchPoems(entries: readonly PoemSearchEntry[], value: string): number[] {
  const query = normalizeSearchQuery(value);
  if (!query) return entries.map((entry) => entry.id);

  const number = /^第?(\d+)番?$/.exec(query);
  if (number) {
    const id = Number(number[1]);
    return entries.filter((entry) => entry.id === id).map((entry) => entry.id);
  }
  return entries.filter((entry) => entry.text.includes(query)).map((entry) => entry.id);
}
