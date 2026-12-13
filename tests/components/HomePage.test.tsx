import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import { POEMS } from '@/data/poems';

describe('HomePage', () => {
  // 一覧の data 属性と絞り込みは別々の場所にあるため、本物の一覧でつながりを確かめる
  it.each([
    ['決まり字', 'ichiji', POEMS.filter((poem) => poem.kimariGroup === 'ichiji').length],
    ['テーマ', 'love', POEMS.filter((poem) => poem.themes.includes('love')).length],
    ['時代', 'kamakura', POEMS.filter((poem) => poem.era === 'kamakura').length],
  ])('filters the real poem list by %s', (label, value, expected) => {
    const { container } = render(<HomePage />);
    fireEvent.change(screen.getByRole('combobox', { name: label }), { target: { value } });

    expect(expected).toBeGreaterThan(0);
    expect(container.querySelectorAll('[data-poem-id]:not([hidden])')).toHaveLength(expected);
  });
});
