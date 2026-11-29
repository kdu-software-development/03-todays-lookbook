export const searchProviders = [
  { name: "무신사", base: "https://www.musinsa.com/search/goods" },
  { name: "29CM", base: "https://www.29cm.co.kr/store/search" },
] as const;

// Confirmed through each storefront's public search UI on 2026-11-03.
// Links only: no scraping, catalog ingestion, product/price/stock claims.
export function productSearchUrl(
  provider: (typeof searchProviders)[number],
  keyword: string,
) {
  const url = new URL(provider.base);
  url.searchParams.set("keyword", keyword);
  if (provider.name === "29CM") url.searchParams.set("sort", "RECOMMENDED");
  return url.toString();
}
