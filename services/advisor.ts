/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { analyzeCityGrid, CityGridAnalysis } from '../sim/advisorAnalysis';
import {
  AdvisorHistory,
  BuildingType,
  CityGoal,
  CityStats,
  Grid,
  NewsItem,
} from '../types';
import {
  AdvisorCategory,
  formatAdvisorDirective,
  getAdvisorTemplates,
  getFallbackNewsPool,
  loadLocale,
  Locale,
} from '../utils/i18n';
import { buildAmbientHeadline, pickUniqueTemplate } from './newsTemplates';

export const createInitialAdvisorHistory = (): AdvisorHistory => ({
  completedCount: 0,
  recentDescriptions: [],
});

export const recordGoalInHistory = (
  history: AdvisorHistory,
  goal: Pick<CityGoal, 'description' | 'category'>,
  completed = false,
): AdvisorHistory => {
  const last = history.recentDescriptions[history.recentDescriptions.length - 1];
  const recentDescriptions =
    last === goal.description
      ? history.recentDescriptions
      : [...history.recentDescriptions, goal.description].slice(-60);
  return {
    completedCount: completed ? history.completedCount + 1 : history.completedCount,
    lastCategory: goal.category ?? history.lastCategory,
    recentDescriptions,
  };
};

interface GoalCandidate {
  category: AdvisorCategory;
  priority: number;
  targetType: CityGoal['targetType'];
  targetValue: number;
  buildingType?: BuildingType;
  reward: number;
  locationHint?: string;
  templates: string[];
}

const roundTo = (value: number, step: number) =>
  Math.max(step, Math.round(value / step) * step);

const buildCandidates = (
  stats: CityStats,
  analysis: CityGridAnalysis,
  chainStep: number,
  locale: Locale,
): GoalCandidate[] => {
  const completedCount = Math.max(0, chainStep - 1);
  const scaleFactor = 1 + completedCount * 0.15;
  const stepBonus = Math.floor(completedCount / 3);
  const counts = analysis.counts;
  const res = counts[BuildingType.Residential] || 0;
  const com = counts[BuildingType.Commercial] || 0;
  const ind = counts[BuildingType.Industrial] || 0;
  const parks =
    (counts[BuildingType.Park] || 0) +
    (counts[BuildingType.ParkPlayground] || 0) +
    (counts[BuildingType.ParkFountain] || 0);

  const list: GoalCandidate[] = [];

  if (analysis.damaged.length > 0) {
    const loc = analysis.damagedRegion;
    list.push({
      category: 'repair',
      priority: 1,
      targetType: 'repair_all',
      targetValue: 0,
      reward: Math.round(280 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('repair', { loc }, locale),
    });
  }

  if (analysis.disconnected.length > 0) {
    const loc = analysis.disconnectedRegion;
    list.push({
      category: 'connectivity',
      priority: 1,
      targetType: 'connect_all',
      targetValue: 0,
      reward: Math.round(240 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('connectivity', { loc }, locale),
    });
  }

  if (analysis.parkless.length > 0 || stats.happiness < 65 || parks * 3 < res) {
    const loc = analysis.parkless.length > 0 ? analysis.parklessRegion : 'central downtown';
    const addParks = Math.min(4, 1 + Math.floor(completedCount / 4));
    const currentPark = counts[BuildingType.Park] || 0;
    list.push({
      category: 'parks',
      priority: analysis.parkless.length > 0 ? 1 : 2,
      targetType: 'building_count',
      buildingType: BuildingType.Park,
      targetValue: currentPark + addParks,
      reward: Math.round((180 + addParks * 60) * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('parks', { loc, count: addParks }, locale),
    });
  }

  if (analysis.pollution.length > 0) {
    const loc = analysis.pollutionRegion;
    const goalJoy = Math.min(95, Math.max(60, Math.round(stats.happiness / 5) * 5 + 10));
    list.push({
      category: 'pollution',
      priority: 1,
      targetType: 'happiness',
      targetValue: goalJoy,
      reward: Math.round(320 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('pollution', { loc, target: goalJoy }, locale),
    });
  }

  if (analysis.serviceGaps.power > 0) {
    const loc = analysis.serviceGaps.powerRegion;
    list.push({
      category: 'service_power',
      priority: 2,
      targetType: 'building_count',
      buildingType: BuildingType.PowerPlant,
      targetValue: (counts[BuildingType.PowerPlant] || 0) + 1,
      reward: Math.round(360 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('service_power', { loc }, locale),
    });
  }

  if (stats.milestoneTier >= 1 && analysis.serviceGaps.fire > 0) {
    const loc = analysis.serviceGaps.fireRegion;
    list.push({
      category: 'service_fire',
      priority: 2,
      targetType: 'building_count',
      buildingType: BuildingType.FireStation,
      targetValue: (counts[BuildingType.FireStation] || 0) + 1,
      reward: Math.round(420 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('service_fire', { loc }, locale),
    });
  }

  if (stats.milestoneTier >= 1 && analysis.serviceGaps.school > 0) {
    const loc = analysis.serviceGaps.schoolRegion;
    list.push({
      category: 'service_school',
      priority: 2,
      targetType: 'building_count',
      buildingType: BuildingType.School,
      targetValue: (counts[BuildingType.School] || 0) + 1,
      reward: Math.round(440 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('service_school', { loc }, locale),
    });
  }

  if (stats.milestoneTier >= 2 && analysis.serviceGaps.police > 0) {
    const loc = analysis.serviceGaps.policeRegion;
    list.push({
      category: 'service_police',
      priority: 2,
      targetType: 'building_count',
      buildingType: BuildingType.PoliceStation,
      targetValue: (counts[BuildingType.PoliceStation] || 0) + 1,
      reward: Math.round(480 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('service_police', { loc }, locale),
    });
  }

  if (stats.milestoneTier >= 2 && analysis.serviceGaps.hospital > 0) {
    const loc = analysis.serviceGaps.hospitalRegion;
    list.push({
      category: 'service_hospital',
      priority: 2,
      targetType: 'building_count',
      buildingType: BuildingType.Hospital,
      targetValue: (counts[BuildingType.Hospital] || 0) + 1,
      reward: Math.round(540 * scaleFactor),
      locationHint: loc,
      templates: getAdvisorTemplates('service_hospital', { loc }, locale),
    });
  }

  const addCom = 1 + Math.min(3, Math.floor(completedCount / 3));
  list.push({
    category: 'commercial',
    priority: com < Math.ceil(res / 2) || stats.demand.commercial > 20 ? 2 : 3,
    targetType: 'building_count',
    buildingType: BuildingType.Commercial,
    targetValue: com + addCom,
    reward: Math.round((360 + addCom * 80) * scaleFactor),
    templates: getAdvisorTemplates('commercial', { count: addCom }, locale),
  });

  const addRes = 2 + Math.min(3, stepBonus);
  list.push({
    category: 'residential',
    priority: res <= com + ind || stats.demand.residential > 20 ? 2 : 3,
    targetType: 'building_count',
    buildingType: BuildingType.Residential,
    targetValue: res + addRes,
    reward: Math.round((340 + addRes * 60) * scaleFactor),
    templates: getAdvisorTemplates('residential', { count: addRes }, locale),
  });

  const addInd = 1 + Math.min(2, Math.floor(completedCount / 4));
  list.push({
    category: 'industrial',
    priority: ind < Math.max(1, Math.floor(com / 2)) || stats.demand.industrial > 20 ? 2 : 3,
    targetType: 'building_count',
    buildingType: BuildingType.Industrial,
    targetValue: ind + addInd,
    reward: Math.round((400 + addInd * 90) * scaleFactor),
    templates: getAdvisorTemplates('industrial', { count: addInd }, locale),
  });

  const targetPop = roundTo(stats.population * 1.35 + 45 + completedCount * 20, 25);
  list.push({
    category: 'population',
    priority: 3,
    targetType: 'population',
    targetValue: targetPop,
    reward: Math.round(450 * scaleFactor),
    templates: getAdvisorTemplates('population', { target: targetPop }, locale),
  });

  const targetMoney = roundTo(Math.max(stats.money, 500) * 1.25 + 400 + completedCount * 150, 250);
  list.push({
    category: 'money',
    priority: 3,
    targetType: 'money',
    targetValue: targetMoney,
    reward: Math.round(350 * scaleFactor),
    templates: getAdvisorTemplates('money', { target: targetMoney }, locale),
  });

  const targetHap = Math.min(96, Math.max(70, Math.round(stats.happiness / 5) * 5 + 10));
  list.push({
    category: 'happiness',
    priority: stats.happiness < 70 ? 2 : 3,
    targetType: 'happiness',
    targetValue: targetHap,
    reward: Math.round(330 * scaleFactor),
    templates: getAdvisorTemplates('happiness', { target: targetHap }, locale),
  });

  return list;
};

export const generateCityGoal = (
  stats: CityStats,
  grid: Grid,
  history?: AdvisorHistory,
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): CityGoal => {
  const hist = history ?? createInitialAdvisorHistory();
  const chainStep = hist.completedCount + 1;
  const analysis = analyzeCityGrid(grid, stats);
  const all = buildCandidates(stats, analysis, chainStep, locale);

  const nonRepeatingCat = all.filter((c) => c.category !== hist.lastCategory);
  const catPool = nonRepeatingCat.length > 0 ? nonRepeatingCat : all;

  const recentSet = new Set(hist.recentDescriptions);
  const minPriority = Math.min(...catPool.map((c) => c.priority));
  const topTier = catPool.filter((c) => c.priority === minPriority);

  const unusedTop = topTier.filter((c) =>
    c.templates.some((t) => !recentSet.has(t)),
  );
  const finalPool =
    unusedTop.length > 0
      ? unusedTop
      : catPool.filter((c) => c.templates.some((t) => !recentSet.has(t)));

  const pickedPool = finalPool.length > 0 ? finalPool : topTier;
  const selected = pickedPool[Math.floor(rng() * pickedPool.length)];
  const unusedTemplates = selected.templates.filter((t) => !recentSet.has(t));
  const description =
    unusedTemplates.length > 0
      ? unusedTemplates[Math.floor(rng() * unusedTemplates.length)]
      : formatAdvisorDirective(
          selected.templates[Math.floor(rng() * selected.templates.length)],
          chainStep,
          locale,
        );

  return {
    description,
    targetType: selected.targetType,
    targetValue: selected.targetValue,
    ...(selected.buildingType ? { buildingType: selected.buildingType } : {}),
    reward: selected.reward,
    completed: false,
    category: selected.category,
    chainStep,
    ...(selected.locationHint ? { locationHint: selected.locationHint } : {}),
  };
};

export const generateNewsEvent = (
  stats: CityStats,
  grid?: Grid,
  recentTexts: string[] = [],
  rng: () => number = Math.random,
  locale: Locale = loadLocale(),
): NewsItem => {
  if (!grid) {
    const pool = getFallbackNewsPool(stats.day, stats.population, stats.money, locale);
    const picked = pickUniqueTemplate(pool.map((p) => p.text), recentTexts, rng);
    const match = pool.find((p) => p.text === picked) ?? pool[0];
    return { id: `${Date.now()}.${Math.floor(rng() * 1e6)}`, text: match.text, type: match.type };
  }
  const analysis = analyzeCityGrid(grid, stats);
  return buildAmbientHeadline(stats, analysis, recentTexts, rng, locale);
};
