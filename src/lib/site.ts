export const SITE_URL = 'https://hyakunin.howlrs.net';

/** サイト内パスを絶対URLにする。構造化データと sitemap は相対URLを解決できないため。 */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}
