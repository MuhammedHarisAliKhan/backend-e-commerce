import type { MarketParams } from "@/components/filter-bar";

const KEYS: (keyof MarketParams)[] = [
  "q",
  "sub",
  "sort",
  "min",
  "max",
  "loc",
  "delivery",
  "attr",
  "page",
];

export function normalizeMarketParams(
  raw: Record<string, string | string[] | undefined> | undefined,
): MarketParams {
  const params: MarketParams = {};
  if (!raw) return params;
  for (const key of KEYS) {
    const value = raw[key];
    const single = Array.isArray(value) ? value[0] : value;
    if (single) params[key] = single;
  }
  return params;
}
