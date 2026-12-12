import Link from 'next/link';

export const metadata = {
  title: 'ページが見つかりません',
};

export default function NotFound() {
  return (
    <main id="main-content" className="container mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-serif text-3xl font-bold text-sumi">ページが見つかりません</h1>
      <p className="mt-4 font-sans text-koshoku">
        お探しのページは移動したか、URLが間違っている可能性があります。
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          prefetch={false}
          className="rounded-full bg-shu px-6 py-2 font-sans text-washi transition hover:opacity-90"
        >
          100首の一覧へ
        </Link>
        <Link
          href="/quiz/"
          className="rounded-full border border-koshoku/40 px-6 py-2 font-sans text-sumi transition hover:border-shu hover:text-shu"
        >
          クイズに挑戦
        </Link>
      </div>
    </main>
  );
}
