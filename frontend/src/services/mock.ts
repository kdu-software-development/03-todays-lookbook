import { buildMockReport } from "../data/mock.ts";
import type { Budget, Season } from "../types/lookbook";

function previewDelay(signal: AbortSignal, fail: boolean) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted)
      return reject(new DOMException("Cancelled", "AbortError"));
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Cancelled", "AbortError"));
    };
    const timer = globalThis.setTimeout(() => {
      signal.removeEventListener("abort", abort);
      if (fail)
        reject(
          new Error(
            "UI 데모용 실패입니다. 입력은 유지되었어요. 다시 시도해 주세요.",
          ),
        );
      else resolve();
    }, 1700);
    signal.addEventListener("abort", abort, { once: true });
  });
}
export async function analyzeMock(
  signal: AbortSignal,
  fail = false,
): Promise<Season> {
  await previewDelay(signal, fail);
  return "summer";
}
export async function recommendMock(
  season: Season,
  style: string,
  occasion: string,
  signal: AbortSignal,
  fail = false,
  budget: Budget = "200000",
  variant = 0,
  reference:'man'|'woman'|'unisex'='unisex',
) {
  await previewDelay(signal, fail);
  return buildMockReport(season, style, occasion, budget, variant,reference);
}
