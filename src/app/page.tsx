import Image from 'next/image';
import Link from 'next/link';
import { getAllPoems } from '@/lib/poems';
import { JsonLd } from '@/components/JsonLd';
import { KimariBadge } from '@/components/KimariBadge';
import { PoemSearch } from '@/components/PoemSearch';
import { GuideLinks } from '@/components/GuideLinks';
import { createSearchEntry } from '@/lib/search';
import { absoluteUrl } from '@/lib/site';

export const metadata = {
  title: '百人一首 100首 一覧',
  description:
    '百人一首100首を、情景を味わいながら覚えるためのWebアプリ。歌の背景や意味、朗詠、クイズを通して学べます。',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const poems = getAllPoems();
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '百人一首 100首',
    numberOfItems: poems.length,
    itemListElement: poems.map((p) => ({
      '@type': 'ListItem',
      position: p.id,
      url: absoluteUrl(`/poems/${p.slug}/`),
      name: `${p.kamiNoKu}（${p.author}・第${p.id}番）`,
    })),
  };

  return (
    <main id="main-content" className="container mx-auto max-w-5xl px-4 py-8">
      <JsonLd data={itemList} />
      <header className="mb-8">
        {/* 静的書き出しでは next/image が画像を縮小しないため、用意済みの幅から選ばせる */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero.webp"
          srcSet="/images/hero-720.webp 720w, /images/hero-1080.webp 1080w, /images/hero.webp 1376w"
          sizes="(min-width: 1024px) 992px, calc(100vw - 2rem)"
          alt="百人一首 — 四季を彩る絵巻"
          width={1376}
          height={768}
          fetchPriority="high"
          className="mb-6 h-auto w-full overflow-hidden rounded-lg"
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-sumi md:text-4xl">百人一首 100首</h1>
            <p className="mt-2 font-sans text-koshoku">情景を味わいながら、100首を覚える</p>
          </div>
          <Link
            href="/quiz/"
            className="rounded-full bg-shu px-6 py-2 font-sans text-washi transition hover:opacity-90"
          >
            クイズに挑戦 →
          </Link>
        </div>
      </header>
      <section aria-labelledby="poem-list-title">
        <h2 id="poem-list-title" className="sr-only">
          百人一首 一覧
        </h2>
        <PoemSearch entries={poems.map(createSearchEntry)} listId="poem-list" />
        <ul id="poem-list" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {poems.map((poem) => (
            <li
              key={poem.id}
              data-poem-id={poem.id}
              data-kimari={poem.kimariGroup}
              data-theme={poem.themes.join(' ')}
              data-era={poem.era}
            >
              <Link
                href={`/poems/${poem.slug}/`}
                className="group block overflow-hidden rounded border border-koshoku/30 bg-washi transition hover:border-shu hover:shadow-md focus-visible:border-shu"
              >
                <div className="relative aspect-[16/9] bg-washi">
                  <Image
                    src={`/images/poems/thumbs/${poem.slug}.webp`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="px-3 py-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-sans text-xs text-koshoku">第{poem.id}番</span>
                    <KimariBadge group={poem.kimariGroup} kimariJi={poem.kimariJi} />
                  </div>
                  <p className="font-klee text-base leading-relaxed text-sumi group-hover:text-shu">
                    {poem.kamiNoKu}
                  </p>
                  <p className="mt-1 font-sans text-xs text-koshoku">{poem.author}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <GuideLinks />
    </main>
  );
}
