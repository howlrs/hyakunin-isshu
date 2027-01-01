// 百人一首の読みもの (howlrs.net の記事) への案内。遊ぶ・覚える操作の下に置く。
const GUIDES = [
  { slug: 'hyakunin-isshu-kimariji', label: '決まり字と覚える順番' },
  { slug: 'hyakunin-isshu-old-kana', label: '「てふ」はなぜ「ちょう」と読むのか' },
  { slug: 'hyakunin-isshu-poets-timeline', label: '作者を時代でつかむ年表' },
  { slug: 'hyakunin-isshu-seasons', label: '月・花・紅葉の歌' },
  { slug: 'hyakunin-isshu-love-poems', label: '恋の歌43首を読みくらべる' },
];

export function GuideLinks() {
  return (
    <nav aria-labelledby="guide-links-title" className="mt-12 border-t border-koshoku/30 pt-6">
      <h2 id="guide-links-title" className="mb-3 font-sans text-base font-bold text-sumi">
        百人一首の読みもの
      </h2>
      <ul className="space-y-1 font-sans text-sm text-koshoku">
        {GUIDES.map((guide) => (
          <li key={guide.slug}>
            <a
              href={`https://howlrs.net/articles/${guide.slug}`}
              className="inline-block py-1 underline underline-offset-4 hover:text-shu"
            >
              {guide.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
