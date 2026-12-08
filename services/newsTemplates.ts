import { CityGridAnalysis } from '../sim/advisorAnalysis';
import { ActiveCityEvent, BuildingType, CityStats, NewsItem } from '../types';
import {
  getAmbientHeadlineCandidates,
  getBuildingHeadlineEntry,
  getEventHeadlineLines,
  getMilestoneHeadlines,
  loadLocale,
  Locale,
} from '../utils/i18n';

export const pickUniqueTemplate = (
  candidates: string[],
  recentTexts: string[] = [],
  rng: () => number = Math.random,
): string => {
  const recentSet = new Set(recentTexts);
  const fresh = candidates.filter((c) => !recentSet.has(c));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(rng() * pool.length)];
};

const makeNews = (text: string, type: NewsItem['type'], rng: () => number): NewsItem => ({
  id: `${Date.now()}.${Math.floor(rng() * 1e6)}`,
  text,
  type,
});

export const buildBuildingHeadline = (
  type: BuildingType,
  stats: Pick<CityStats, 'day' | 'population'>,
  locationHint: string,
  recentTexts: string[] = [],
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): NewsItem | null => {
  const entry = getBuildingHeadlineEntry(
    type,
    stats.day,
    stats.population,
    locationHint,
    locale,
  );
  if (!entry) return null;
  return makeNews(pickUniqueTemplate(entry.lines, recentTexts, rng), entry.type, rng);
};

export const buildMilestoneHeadline = (
  tierName: string,
  stats: Pick<CityStats, 'day' | 'population' | 'money'>,
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): NewsItem => {
  const candidates = getMilestoneHeadlines(
    tierName,
    stats.day,
    stats.population,
    stats.money,
    locale,
  );
  return makeNews(candidates[Math.floor(rng() * candidates.length)], 'positive', rng);
};

export const buildEventHeadline = (
  event: ActiveCityEvent,
  locationHint: string,
  phase: 'start' | 'end' | 'repaired',
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): NewsItem => {
  const lines = getEventHeadlineLines(event.type, phase, locationHint, locale);
  const newsType: NewsItem['type'] =
    phase === 'repaired'
      ? 'positive'
      : event.type === 'fire'
        ? phase === 'start'
          ? 'negative'
          : 'neutral'
        : event.type === 'festival'
          ? phase === 'start'
            ? 'positive'
            : 'neutral'
          : phase === 'start'
            ? 'negative'
            : 'positive';
  return makeNews(lines[Math.floor(rng() * lines.length)], newsType, rng);
};

export const buildAmbientHeadline = (
  stats: CityStats,
  analysis: CityGridAnalysis,
  recentTexts: string[] = [],
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): NewsItem => {
  const candidates = getAmbientHeadlineCandidates(
    {
      day: stats.day,
      population: stats.population,
      money: stats.money,
      taxRate: stats.taxRate,
      weather: stats.weather,
      commercialDemand: stats.demand.commercial,
      hasDamaged: analysis.damaged.length > 0,
      damagedRegion: analysis.damagedRegion,
      hasDisconnected: analysis.disconnected.length > 0,
      disconnectedRegion: analysis.disconnectedRegion,
      hasPollution: analysis.pollution.length > 0,
      pollutionRegion: analysis.pollutionRegion,
      hasParkless: analysis.parkless.length > 0,
      parklessRegion: analysis.parklessRegion,
      hasPowerGap: analysis.serviceGaps.power > 0,
      powerRegion: analysis.serviceGaps.powerRegion,
    },
    locale,
  );

  const recentSet = new Set(recentTexts);
  const fresh = candidates.filter((c) => !recentSet.has(c.text));
  const pool = fresh.length > 0 ? fresh : candidates;
  const chosen = pool[Math.floor(rng() * pool.length)];
  return makeNews(chosen.text, chosen.type, rng);
};
