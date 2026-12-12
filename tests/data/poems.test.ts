import { describe, it, expect } from 'vitest';
import { POEMS } from '@/data/poems';

describe('POEMS', () => {
  it('contains exactly 100 poems', () => {
    expect(POEMS).toHaveLength(100);
  });

  it('has unique ids 1-100', () => {
    const ids = POEMS.map((p) => p.id).sort((a, b) => a - b);
    expect(ids).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('has unique slugs', () => {
    const slugs = POEMS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(100);
  });

  it('has all required text fields filled (no empty strings)', () => {
    for (const p of POEMS) {
      expect(p.kamiNoKu, `id=${p.id} kamiNoKu`).not.toBe('');
      expect(p.shimoNoKu, `id=${p.id} shimoNoKu`).not.toBe('');
      expect(p.kamiKana, `id=${p.id} kamiKana`).not.toBe('');
      expect(p.shimoKana, `id=${p.id} shimoKana`).not.toBe('');
      expect(p.author, `id=${p.id} author`).not.toBe('');
      expect(p.authorReading, `id=${p.id} authorReading`).not.toBe('');
      expect(p.kimariJi, `id=${p.id} kimariJi`).not.toBe('');
      expect(p.whoWhen, `id=${p.id} whoWhen`).not.toBe('');
      expect(p.scene, `id=${p.id} scene`).not.toBe('');
      expect(p.meaning, `id=${p.id} meaning`).not.toBe('');
    }
  });

  it('has at least one theme per poem', () => {
    for (const p of POEMS) {
      expect(p.themes.length, `id=${p.id}`).toBeGreaterThanOrEqual(1);
    }
  });

  it('has slug starting with id', () => {
    for (const p of POEMS) {
      expect(p.slug.startsWith(`${p.id}-`), `id=${p.id} slug=${p.slug}`).toBe(true);
    }
  });

  it('kimariGroup count matches kimariJi length', () => {
    const lengthMap: Record<string, number> = {
      ichiji: 1,
      niji: 2,
      sanji: 3,
      yonji: 4,
      goji: 5,
      rokuji: 6,
      shichiji: 7,
    };
    for (const p of POEMS) {
      const expectedLen = lengthMap[p.kimariGroup];
      expect(p.kimariJi.length, `id=${p.id} kimariJi="${p.kimariJi}" group=${p.kimariGroup}`).toBe(
        expectedLen,
      );
    }
  });

  it('kimariJi is the prefix of the upper reading', () => {
    for (const p of POEMS) {
      const kana = p.kamiKana.replace(/\s/g, '');
      expect(kana.startsWith(p.kimariJi), `id=${p.id} kimariJi="${p.kimariJi}"`).toBe(true);
    }
  });

  it('kimariJi is the shortest prefix that identifies the poem by sound', () => {
    // 44番「おうことの」は「おおえ」「おおけ」と同じ音で始まるため、語頭の「おう」だけ「おお」に揃えて比べる。
    const sounds = POEMS.map((p) => p.kamiKana.replace(/\s/g, '').replace(/^おう/, 'おお'));
    POEMS.forEach((p, index) => {
      const own = sounds[index];
      const others = sounds.filter((_, i) => i !== index);
      let length = 1;
      while (others.some((other) => other.startsWith(own.slice(0, length)))) length += 1;
      expect(p.kimariJi.length, `id=${p.id} kimariJi="${p.kimariJi}"`).toBe(length);
    });
  });

  it('has the traditional number of poems for each kimariji length', () => {
    const counts = [1, 2, 3, 4, 5, 6].map(
      (length) => POEMS.filter((p) => p.kimariJi.length === length).length,
    );
    expect(counts).toEqual([7, 42, 37, 6, 2, 6]);
  });

  it('does not contradict the era written in the description', () => {
    const eraWords = {
      nara: /飛鳥|奈良/,
      'heian-early': /平安(初期|前期)/,
      'heian-mid': /平安中期/,
      'heian-late': /平安(後期|末期)/,
      kamakura: /鎌倉/,
    };
    for (const p of POEMS) {
      const mentionsEra = Object.values(eraWords).some((word) => word.test(p.whoWhen));
      if (mentionsEra) expect(p.whoWhen, `id=${p.id} era=${p.era}`).toMatch(eraWords[p.era]);
    }
  });
});
