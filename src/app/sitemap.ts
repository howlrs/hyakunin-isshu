import type { MetadataRoute } from 'next';
import { getAllPoems } from '@/lib/poems';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

// lastModified は付けない。ビルド時刻を入れると、内容が同じページまで毎回更新扱いになる。
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/'), changeFrequency: 'monthly', priority: 1.0 },
    { url: absoluteUrl('/quiz/'), changeFrequency: 'monthly', priority: 0.9 },
    { url: absoluteUrl('/about/'), changeFrequency: 'yearly', priority: 0.5 },
    ...getAllPoems().map((p) => ({
      url: absoluteUrl(`/poems/${p.slug}/`),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
