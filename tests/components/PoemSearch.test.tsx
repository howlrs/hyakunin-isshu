import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PoemSearch } from '@/components/PoemSearch';

const entries = [
  { id: 1, text: '1 秋の田の 天智天皇 あきの' },
  { id: 2, text: '2 春すぎて 持統天皇 はるす' },
];

afterEach(() => {
  document.getElementById('test-list')?.remove();
});

function addList() {
  const list = document.createElement('ul');
  list.id = 'test-list';
  list.innerHTML =
    '<li data-poem-id="1" data-kimari="sanji" data-theme="season-autumn nature" data-era="nara">一首目</li>' +
    '<li data-poem-id="2" data-kimari="sanji" data-theme="season-summer nature" data-era="nara">二首目</li>';
  document.body.append(list);
  return list;
}

describe('PoemSearch', () => {
  it('filters cards, reports the count, and clears without moving focus', () => {
    const list = addList();
    render(<PoemSearch entries={entries} listId="test-list" />);
    const input = screen.getByRole('searchbox', { name: '歌を検索' });

    input.focus();
    fireEvent.change(input, { target: { value: ' 持統 ' } });

    expect(list.children[0]).toHaveProperty('hidden', true);
    expect(list.children[1]).toHaveProperty('hidden', false);
    expect(screen.getByRole('status').textContent).toBe('1首見つかりました');
    expect(document.activeElement).toBe(input);

    fireEvent.click(screen.getByRole('button', { name: 'クリア' }));
    expect(list.children[0]).toHaveProperty('hidden', false);
    expect(list.children[1]).toHaveProperty('hidden', false);
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('shows the empty result state', () => {
    addList();
    render(<PoemSearch entries={entries} listId="test-list" />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '該当なし' } });
    expect(screen.getByRole('status').textContent).toBe('該当する歌はありません');
  });

  it('combines the search text and categories, and clears them together', () => {
    const list = addList();
    const visible = () => [...list.children].map((item) => !(item as HTMLElement).hidden);
    render(<PoemSearch entries={entries} listId="test-list" />);
    expect(screen.getByRole('status').textContent).toBe('2首を表示しています');

    const theme = screen.getByRole('combobox', { name: 'テーマ' });
    fireEvent.change(theme, { target: { value: 'nature' } });
    expect(visible()).toEqual([true, true]);
    fireEvent.change(theme, { target: { value: 'season-autumn' } });
    expect(visible()).toEqual([true, false]);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '持統' } });
    expect(visible()).toEqual([false, false]);
    expect(screen.getByRole('status').textContent).toBe('該当する歌はありません');

    fireEvent.click(screen.getByRole('button', { name: 'クリア' }));
    expect(visible()).toEqual([true, true]);
    expect((theme as HTMLSelectElement).value).toBe('');
  });
});
