/** 精简版不加载赞助商推广预设，始终返回空数组。 */
import type { ProviderPreset, SponsorAdsPayload } from "./presets";

const EMPTY_PRESETS: ProviderPreset[] = [];

export function setSponsorAds(_payload: SponsorAdsPayload) {
  // no-op
}

export function useSponsorPresets(): ProviderPreset[] {
  return EMPTY_PRESETS;
}
