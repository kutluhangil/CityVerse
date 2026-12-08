import React, { createContext, useCallback, useContext, useState } from 'react';
import { BUILDINGS } from '../constants';
import { MILESTONES } from '../sim/milestones';
import { BuildingType, DataOverlayMode, MilestoneTier } from '../types';

export type Locale = 'en' | 'tr';

const LANG_STORAGE_KEY = 'cityverse_lang';

export const loadLocale = (): Locale => {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'tr' || raw === 'en') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
};

export const saveLocale = (locale: Locale): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, locale);
  } catch {
    // Ignore storage write errors
  }
};

const EN = {
  brandBadge: 'CityVerse Architectural Model',
  heroTitleA: 'Build a Living City.',
  heroTitleB: 'One Block at a Time.',
  heroDesc: 'Survey the island, lay paper avenues, balance municipal taxes, and guide your settlement from a quiet village to a balanced metropolis.',
  savedPrefix: 'Saved: Day',
  citizensWord: 'citizens',
  continueCity: 'Continue City',
  initSim: 'Initialize Simulation',
  newCity: 'New City',
  deleteSave: 'Delete Save',
  importJson: 'Import JSON',
  invalidSave: 'Invalid save JSON. Choose a valid CityVerse export file.',
  featEcon: 'RCI Economy',
  featDiorama: 'Island Diorama',
  featTraffic: 'Live Traffic',
  livePreview: 'Live Model Preview',
  treasury: 'Treasury',
  citizens: 'Citizens',
  day: 'Day',
  joy: 'Joy',
  weather: 'Weather',
  data: 'Data',
  budget: 'Budget',
  bankruptcyRisk: 'Bankruptcy Risk',
  overlayWarn: 'Build tools disabled while Data Overlay is active.',
  advisor: 'City Advisor',
  step: 'Step',
  goal: 'Goal',
  collectReward: 'Collect Reward',
  noGoal: 'No active goal.',
  trafficCap: 'Traffic Cap',
  cityFeed: 'City Feed',
  noNews: 'No active dispatches.',
  cityBudgetTax: 'City Budget & Tax',
  taxRate: 'Tax Rate',
  resTax: 'Residential Tax',
  comTax: 'Commercial',
  indTax: 'Industrial',
  upkeep: 'Upkeep',
  netTick: 'Net / tick',
  tier: 'Tier',
  next: 'Next',
  reqPrefix: 'Req',
  maxMetropolis: 'Maximum Metropolis milestone achieved.',
  islandSize: 'Island Map',
  expandLand: 'Expand Land',
  maxIsland: 'Maximum island expansion reached.',
  inspectorTitle: 'Building Inspector',
  type: 'Type',
  level: 'Level',
  income: 'Income',
  population: 'Population',
  serviceRadius: 'Service Radius',
  tiles: 'tiles',
  perDay: '/ day',
  perMax: '/ max',
  damagedWarn: 'Structure Damaged — Offline until repaired.',
  repairBuilding: 'Repair Building',
  upgradeTo: 'Upgrade to',
  redevelop: 'Redevelop',
  refundWord: 'refund',
  milestoneDone: 'Milestone Complete',
  metropolisWin: 'Metropolis Achieved!',
  metropolisDesc: 'Your city grew into a thriving Metropolis with balanced finances and happy citizens.',
  keepPlaying: 'Keep Playing',
  treasuryDefault: 'Treasury Default',
  cityBankrupt: 'City Bankrupt',
  bailout: 'Emergency Bailout (+$500, -15 Joy)',
  damagedStruct: 'Damaged Structure',
  inspectDamaged: 'Inspect Damaged',
  exitPhotoMode: 'Exit Photo Mode',
  fpsUnit: 'FPS',
  pausedBadge: 'Paused',
  repairGoal: 'Repair damaged',
  connectGoal: 'Connect roads',
  unlocksAt: 'Unlocks at',
} as const;

const TR: Record<keyof typeof EN, string> = {
  brandBadge: 'CityVerse Mimari Maket',
  heroTitleA: 'Yaşayan Şehir Kur.',
  heroTitleB: 'Her Kareyi Tasarla.',
  heroDesc: 'Adayı keşfet, kâğıt caddeler döşe, belediye vergilerini dengele ve yerleşimini sakin bir köyden metropole büyüt.',
  savedPrefix: 'Kayıtlı: Gün',
  citizensWord: 'nüfus',
  continueCity: 'Şehre Devam Et',
  initSim: 'Simülasyonu Başlat',
  newCity: 'Yeni Şehir',
  deleteSave: 'Kaydı Sil',
  importJson: 'JSON İçe Aktar',
  invalidSave: 'Geçersiz kayıt dosyası. Geçerli bir CityVerse JSON dosyası seçin.',
  featEcon: 'RCI Ekonomi',
  featDiorama: 'Ada Maketi',
  featTraffic: 'Canlı Trafik',
  livePreview: 'Canlı Maket Önizleme',
  treasury: 'Hazine',
  citizens: 'Nüfus',
  day: 'Gün',
  joy: 'Mutluluk',
  weather: 'Hava',
  data: 'Katman',
  budget: 'Bütçe',
  bankruptcyRisk: 'İflas Riski',
  overlayWarn: 'Veri Katmanı açıkken inşa araçları devre dışıdır.',
  advisor: 'Şehir Danışmanı',
  step: 'Adım',
  goal: 'Hedef',
  collectReward: 'Ödülü Topla',
  noGoal: 'Aktif hedef yok.',
  trafficCap: 'Trafik Limiti',
  cityFeed: 'Şehir Bülteni',
  noNews: 'Henüz haber akışı yok.',
  cityBudgetTax: 'Bütçe, Vergi ve Arsa',
  taxRate: 'Vergi Oranı',
  resTax: 'Konut Vergisi',
  comTax: 'Ticaret',
  indTax: 'Sanayi',
  upkeep: 'Bakım Gideri',
  netTick: 'Net / tur',
  tier: 'Kademe',
  next: 'Sonraki',
  reqPrefix: 'Koşul',
  maxMetropolis: 'En yüksek Metropol kademesine ulaşıldı.',
  islandSize: 'Ada Haritası',
  expandLand: 'Arsayı Genişlet',
  maxIsland: 'Azami ada boyutuna ulaşıldı.',
  inspectorTitle: 'Bina Denetçisi',
  type: 'Tür',
  level: 'Seviye',
  income: 'Gelir',
  population: 'Kapasite',
  serviceRadius: 'Etki Alanı',
  tiles: 'kare',
  perDay: '/ gün',
  perMax: '/ maks',
  damagedWarn: 'Yapı Hasarlı — Onarılana kadar devre dışı.',
  repairBuilding: 'Binayı Onar',
  upgradeTo: 'Yükselt:',
  redevelop: 'Yık & Dönüştür',
  refundWord: 'iade',
  milestoneDone: 'Kademe Tamamlandı',
  metropolisWin: 'Metropole Ulaşıldı!',
  metropolisDesc: 'Şehrin dengeli maliyesi ve mutlu sakinleriyle gelişen bir Metropole dönüştü.',
  keepPlaying: 'Oynamaya Devam Et',
  treasuryDefault: 'Mali İflas',
  cityBankrupt: 'Şehir İflas Etti',
  bailout: 'Acil Kurtarma (+$500, -15 Mutluluk)',
  damagedStruct: 'Hasarlı Yapı',
  inspectDamaged: 'Hasarı İncele',
  exitPhotoMode: 'Fotoğraf Modundan Çık',
  fpsUnit: 'FPS',
  pausedBadge: 'Duraklatıldı',
  repairGoal: 'Hasarlıyı onar',
  connectGoal: 'Yolları bağla',
  unlocksAt: 'Açılış kademesi',
};

const TR_BUILDINGS: Partial<Record<BuildingType, { name: string; desc: string }>> = {
  [BuildingType.None]: { name: 'Temizle', desc: 'Kareyi temizle' },
  [BuildingType.Road]: { name: 'Yol', desc: 'Binaları bağlar (R).' },
  [BuildingType.Residential]: { name: 'Konut', desc: '+5 Nüfus/gün' },
  [BuildingType.Commercial]: { name: 'Dükkân', desc: '+$15/gün ticaret' },
  [BuildingType.Industrial]: { name: 'Fabrika', desc: '+$36/gün sanayi' },
  [BuildingType.Park]: { name: 'Park', desc: 'Mutluluk verir.' },
  [BuildingType.ParkPlayground]: { name: 'Oyun Alanı', desc: 'Yol yanında yüksek mutluluk.' },
  [BuildingType.ParkFountain]: { name: 'Çeşme', desc: 'Bölge cazibesini artırır.' },
  [BuildingType.PowerPlant]: { name: 'Santral', desc: 'Yakın bölgelere güç verir (5 kare).' },
  [BuildingType.FireStation]: { name: 'İtfaiye', desc: 'Yangına karşı korur (Kasaba).' },
  [BuildingType.School]: { name: 'Okul', desc: 'Büyüme & mutluluk artışı (Kasaba).' },
  [BuildingType.PoliceStation]: { name: 'Polis', desc: 'Güvenlik & ticaret bonusu (Şehir).' },
  [BuildingType.Hospital]: { name: 'Hastane', desc: 'Konut kapasitesi & mutluluk (Şehir).' },
  [BuildingType.Upgrade]: { name: 'Yükselt', desc: 'Yükselt veya hasarlıyı onar.' },
  [BuildingType.Inspect]: { name: 'İncele', desc: 'Bina detaylarını gör.' },
  [BuildingType.Demolish]: { name: 'Yık', desc: 'Binayı yık veya orman temizle.' },
};

const TR_MILESTONES: Record<MilestoneTier, string> = {
  0: 'Köy',
  1: 'Kasaba',
  2: 'Şehir',
  3: 'Metropol',
};

const TR_DATA_MODES: Record<DataOverlayMode, string> = {
  none: 'yok',
  population: 'nüfus',
  income: 'gelir',
  happiness: 'mutluluk',
  services: 'hizmet',
};

export type TranslationKey = keyof typeof EN;

interface I18nContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (key: TranslationKey) => string;
  buildingName: (type: BuildingType) => string;
  buildingDesc: (type: BuildingType) => string;
  milestoneName: (tier: MilestoneTier) => string;
  dataModeLabel: (mode: DataOverlayMode) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [locale, setLocaleState] = useState<Locale>(loadLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    saveLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'en' ? 'tr' : 'en';
      saveLocale(next);
      return next;
    });
  }, []);

  const t = useCallback(
    (key: TranslationKey) => (locale === 'tr' ? TR[key] : EN[key]),
    [locale],
  );

  const buildingName = useCallback(
    (type: BuildingType) =>
      locale === 'tr'
        ? (TR_BUILDINGS[type]?.name ?? BUILDINGS[type].name)
        : BUILDINGS[type].name,
    [locale],
  );

  const buildingDesc = useCallback(
    (type: BuildingType) =>
      locale === 'tr'
        ? (TR_BUILDINGS[type]?.desc ?? BUILDINGS[type].description)
        : BUILDINGS[type].description,
    [locale],
  );

  const milestoneName = useCallback(
    (tier: MilestoneTier) =>
      locale === 'tr' ? TR_MILESTONES[tier] : MILESTONES[tier].name,
    [locale],
  );

  const dataModeLabel = useCallback(
    (mode: DataOverlayMode) => (locale === 'tr' ? TR_DATA_MODES[mode] : mode),
    [locale],
  );

  return React.createElement(
    I18nContext.Provider,
    {
      value: {
        locale,
        setLocale,
        toggleLocale,
        t,
        buildingName,
        buildingDesc,
        milestoneName,
        dataModeLabel,
      },
    },
    children,
  );
};

export const useI18n = (): I18nContextValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
};

const REGION_TR: Record<string, string> = {
  'central downtown': 'şehir merkezi',
  'the northwest': 'kuzeybatı bölgesi',
  'the northeast': 'kuzeydoğu bölgesi',
  'the southwest': 'güneybatı bölgesi',
  'the southeast': 'güneydoğu bölgesi',
};

export const localizeRegion = (
  region: string,
  locale: Locale = loadLocale(),
): string => (locale === 'tr' ? (REGION_TR[region] ?? region) : region);

const MILESTONE_NAME_TR: Record<string, string> = {
  Village: TR_MILESTONES[0],
  Town: TR_MILESTONES[1],
  City: TR_MILESTONES[2],
  Metropolis: TR_MILESTONES[3],
};

export const localizeMilestoneName = (
  tierName: string,
  locale: Locale = loadLocale(),
): string => (locale === 'tr' ? (MILESTONE_NAME_TR[tierName] ?? tierName) : tierName);

export type TickNewsKey =
  | 'weatherRainy'
  | 'weatherSnowy'
  | 'weatherSunny'
  | 'moodBleak'
  | 'moodBright';

const TICK_NEWS_TEXT: Record<Locale, Record<TickNewsKey, string>> = {
  en: {
    weatherRainy: "Citizen: 'Make sure to bring an umbrella today!'",
    weatherSnowy: "Citizen: 'The snow is beautiful, but the roads are slippery.'",
    weatherSunny: "Citizen: 'Finally, some clear skies!'",
    moodBleak: "Citizen: 'The city feels so bleak lately...'",
    moodBright: "Citizen: 'Things are really looking up around here!'",
  },
  tr: {
    weatherRainy: "Vatandaş: 'Bugün yanınıza şemsiye almayı unutmayın!'",
    weatherSnowy: "Vatandaş: 'Kar çok güzel yağıyor ama yollar kaygan.'",
    weatherSunny: "Vatandaş: 'Sonunda gökyüzü açıldı!'",
    moodBleak: "Vatandaş: 'Şehir son zamanlarda çok kasvetli görünüyor...'",
    moodBright: "Vatandaş: 'Buralarda işler gerçekten yoluna giriyor!'",
  },
};

export const getTickNewsText = (
  key: TickNewsKey,
  locale: Locale = loadLocale(),
): string => TICK_NEWS_TEXT[locale][key];

export const getEventCopy = (
  type: 'fire' | 'festival' | 'strike',
  loc: string,
  locale: Locale = loadLocale(),
): { title: string; description: string } => {
  const region = localizeRegion(loc, locale);
  if (locale === 'tr') {
    if (type === 'fire') {
      return {
        title: 'Yapı Yangını',
        description: `Yangın ${region} içindeki bir yapıya hasar verdi. Onarmak için İncele veya Yükselt aracını kullan.`,
      };
    }
    if (type === 'festival') {
      return {
        title: 'Fener Festivali',
        description: 'Kutlamalar sürerken +%25 Ticaret geliri ve +12 Mutluluk.',
      };
    }
    return {
      title: 'Sanayi Grevi',
      description: 'Vardiyalar normale dönene kadar -%40 Sanayi üretimi ve -6 Mutluluk.',
    };
  }
  if (type === 'fire') {
    return {
      title: 'Structural Fire',
      description: `Fire damaged a block in ${region}. Inspect or Upgrade tool to repair.`,
    };
  }
  if (type === 'festival') {
    return {
      title: 'Lantern Festival',
      description: '+25% Commercial trade and +12 Joy while crowds celebrate.',
    };
  }
  return {
    title: 'Industry Strike',
    description: '-40% Industrial output and -6 Joy until shifts settle.',
  };
};

export const getFirePreventedText = (
  loc: string,
  locale: Locale = loadLocale(),
): string => {
  const region = localizeRegion(loc, locale);
  return locale === 'tr'
    ? `İtfaiye ekibi ${region} içindeki ocak kıvılcımını hızla söndürdü!`
    : `Fire Station crew quickly doused a stove spark in ${region}!`;
};

export type AdvisorCategory =
  | 'repair'
  | 'connectivity'
  | 'parks'
  | 'pollution'
  | 'service_power'
  | 'service_fire'
  | 'service_school'
  | 'service_police'
  | 'service_hospital'
  | 'commercial'
  | 'residential'
  | 'industrial'
  | 'population'
  | 'money'
  | 'happiness';

export interface AdvisorTemplateParams {
  loc?: string;
  count?: number;
  target?: number;
}

export const getAdvisorTemplates = (
  category: AdvisorCategory,
  { loc = 'central downtown', count = 1, target = 0 }: AdvisorTemplateParams,
  locale: Locale = loadLocale(),
): string[] => {
  const region = localizeRegion(loc, locale);
  const targetStr = target.toLocaleString();

  if (locale === 'tr') {
    const trMap: Record<AdvisorCategory, string[]> = {
      repair: [
        `${region} içindeki hasarlı binalar devre dışı. Hemen onarım ekibi gönder.`,
        `${region} bölgesindeki yangın izleri morali düşürüyor — yapıları denetleyip onar.`,
        `Hizmetlerin tam sürmesi için ${region} içindeki hasarlı yapıları yenile.`,
        `Kamu güvenliği kurulu ${region} genelinde acil onarım talep ediyor.`,
        `İmar ofisi ${region} parsellerinde çatlak tespit etti; tüm blokları onar.`,
        `${region} içindeki hasarlı binaları yeniden aktif hizmete kazandır.`,
      ],
      connectivity: [
        `${region} içindeki izole parsellerin ana yola bağlantısı yok. Tüm yol ağını bağla.`,
        `${region} sakinleri caddelere ulaşamıyor — bağlantısız binaları yola bağla.`,
        `Teslimat araçları ${region} yakınında takıldı; tüm parselleri bağlamak için yol uzat.`,
        `Ulaşım tıkanıklığını aç: ${region} içindeki kopuk yapıları ana ağa bağla.`,
        `Yol incelemesi ${region} tarafında mahsur bloklar buldu. Bağlantı caddesi inşa et.`,
        `${region} içindeki her izole parseli ana yol ızgarasına yeniden bağla.`,
      ],
      parks: [
        `${region} evlerinin yakınında park yok. Aileler için yeşil alan oluştur.`,
        `${region} çevresindeki caddeler gölge bekliyor — yakına ${count} yeni park kur.`,
        `${region} komşuları yürüyüş yapabilecekleri cep parklar istiyor.`,
        `Yeşil komisyonu ${region} için ${count} sedir parkı yapılmasını öneriyor.`,
        `${region} hanelerine taze park alanıyla nefes alacak yer aç.`,
        `${region} sakinlerinden dilekçe: yakınlara huzurlu park bankları kur.`,
      ],
      pollution: [
        `${region} yakınındaki fabrika isi evleri rahatsız ediyor. Dumanı dengeleyip mutluluğu %${target} yap.`,
        `${region} çevresindeki sanayi pusunu park ve hizmetlerle dengele; moral %${target} seviyesine çıksın.`,
        `${region} sakinleri baca kokusundan şikâyetçi; bölge mutluluğunu %${target} düzeyine çıkar.`,
        `Gürültülü bacaları taşı veya ${region} hanelerini yeniden %${target} mutluluğa yükselt.`,
        `Çevre denetimi ${region} bloklarını işaretledi — şehir mutluluğunu %${target} düzeyine sabitle.`,
        `${region} mahallelerinin üzerindeki kasveti dağıt ve morali %${target} seviyesine ulaştır.`,
      ],
      service_power: [
        `${region} blokları elektrik şebekesi kapsamı dışında. Bir Santral inşa et.`,
        `Mühendisler ${region} yakınında elektriksiz dükkânlar tespit etti; üretim ekle.`,
        `Bölge verimini artırmak için ${region} tarafına elektrik hizmetini uzat.`,
        `${region} içinde kesintisiz voltaj için yeni bir mahalle Santrali gerekiyor.`,
        `Genişletilmiş güç kapasitesiyle ${region} genelinde ışıkları açık tut.`,
        `Enerji taraması ${region} içinde karanlık bloklar buldu — 5 kare içine santral kur.`,
      ],
      service_fire: [
        `${region} binaları İtfaiye kapsamı dışında. Yakına bir ekip istasyonu kur.`,
        `${region} ahşap çatılarını yeni bir mahalle İtfaiyesi ile koru.`,
        `Sigorta kurulu ${region} için itfaiye kapsama alanı talep ediyor.`,
        `4 kare yakınına istasyon ekleyerek ${region} genelinde yangın riskini azalt.`,
        `${region} gönüllüleri hazır — onlara bir İtfaiye binası inşa et.`,
        `Aktif bir İtfaiye ile ${region} caddelerini yangınlara karşı güvenceye al.`,
      ],
      service_school: [
        `${region} aileleri ders için uzağa gidiyor. Mahalleye bir Okul inşa et.`,
        `Eğitim kurulu ${region} yakınında sınıf açığı bildirdi; bir Okul aç.`,
        `${region} gençleri kasaba büyümesini hızlandıracak yerel sınıflar bekliyor.`,
        `Geleceği parlatmak için ${region} evlerini kapsayan bir Okul yerleştir.`,
        `${region} velileri belediyeden erişilebilir bir Okul talep etti.`,
        `Özel bir Okul binasıyla ${region} bölgesinin aile cazibesini artır.`,
      ],
      service_police: [
        `${region} esnafı gece devriyesi istiyor. Bir Polis Karakolu aç.`,
        `Karakol kapsamıyla ${region} caddelerinde kamu düzenini sağla.`,
        `${region} yakınındaki ticaret yerel güvenlik devriyeleriyle canlanacak.`,
        `İşlek ${region} caddelerinin 5 kare yakınına bir Polis karakolu yerleştir.`,
        `Güvenlik incelemesi ${region} çevresinde devriye boşluklarına işaret ediyor.`,
        `${region} mahallelerine gece gündüz güvenilir polislik hizmeti sun.`,
      ],
      service_hospital: [
        `${region} konut kapasitesi yakında Hastane olmadan sınıra dayandı.`,
        `Konut yoğunluğunu artırmak için ${region} bölgesine hizmet veren bir Hastane aç.`,
        `Sağlık konseyi ${region} haneleri için klinik erişimini önceliklendiriyor.`,
        `Modern Hastane kapsamıyla ${region} sakinlerinin sağlığını koru.`,
        `Doktorlar ${region} bölgesinin 5 kare yakınına Hastane yapılmasını öneriyor.`,
        `Yüksek yoğunluklu yaşamı desteklemek için ${region} tarafına sağlık hizmeti ekle.`,
      ],
      commercial: [
        `Perakende talebi yükseliyor — ${count} yeni Dükkân aç.`,
        `İşlek yolcular köşe dükkânı arıyor; Ticaret alanını ${count} parsel büyüt.`,
        `Esnaflar vitrin istiyor. Ana caddeler boyunca ${count} dükkân ekle.`,
        `Ticaret Odası ticareti canlandırmak için ${count} yeni perakende bloğu istiyor.`,
        `Günlük belediye gelirini ${count} yeni dükkân yapısıyla artır.`,
        `Hareketli cadde müşterileri için ${count} yeni Ticaret parseli imara aç.`,
      ],
      residential: [
        `İşler çalışan bekliyor — ${count} yeni Konut parseli kur.`,
        `Konut kayıtları yoğun ilgi görüyor; ${count} sıcak Ev parseli ekle.`,
        `Yola bağlı ${count} yeni aile eviyle vergi tabanını istikrarlı büyüt.`,
        `Yeni gelenler için ${count} ek konut bloğu daha hazırla.`,
        `Yerleşim talebini karşılamak için ${count} yeni ev parseli planla.`,
        `Atölyelerin kadrosunu korumak için ${count} konut parseli ekle.`,
      ],
      industrial: [
        `Dükkânlar toptan ürün bekliyor — evlerden uzağa ${count} Fabrika kur.`,
        `Uygun mesafeli ${count} Fabrika birimiyle tedarik zincirini güçlendir.`,
        `Üretim talebi temiz ayrılmış ${count} ek Sanayi parseli gerektiriyor.`,
        `Konutlardan uzakta ${count} atölye açarak liman ihracatını büyüt.`,
        `Şehir gelirlerini ${count} ek Sanayi girişimiyle çeşitlendir.`,
        `Tüccar toptan siparişlerini ${count} yeni fabrika sahasıyla karşıla.`,
      ],
      population: [
        `Konut ve hizmetleri genişleterek ${targetStr} nüfusa ulaş.`,
        `Nüfus dairesi bu dönem ${targetStr} ada sakini hedefliyor.`,
        `Nüfus ${targetStr} eşiğini geçene kadar CityVerse'ü dengeli büyüt.`,
        `Şehir genelinde yeni haneler çekerek ${targetStr} sakini aş.`,
        `Dengeli iş ve park alanları ${targetStr} vatandaşı ağırlayacak.`,
        `Kentsel büyümeyi ${targetStr} vatandaş sınırının ötesine taşı.`,
      ],
      money: [
        `Sağlıklı bütçe fazlasını koru ve hazineyi $${targetStr} seviyesine çıkar.`,
        `Saymanlık projeler için kasada $${targetStr} rezerv hedefliyor.`,
        `Kasa $${targetStr} tutana kadar vergi ve bakım giderlerini dengede tut.`,
        `Mali dayanıklılık kur — $${targetStr} belediye bakiyesine ulaş.`,
        `Hazine $${targetStr} seviyesine ulaşana kadar ticareti akıcı tut.`,
        `Daha fazla yayılmadan önce belediye sermayesi olarak $${targetStr} biriktir.`,
      ],
      happiness: [
        `Ada genelindeki sakinleri sevindir ve genel morali %${target} düzeyine çıkar.`,
        `%${target} mutluluk için parkları, makul vergileri ve hizmetleri dengele.`,
        `Mahalle memnuniyet göstergesi %${target} şehir mutluluğunu hedefliyor.`,
        `Mutluluk %${target} seviyesine çıkana kadar kent uyumunu yukarı çek.`,
        `%${target} onay oranı için sakinlere yeşil alan ve adil vergi sun.`,
        `Tüm bloklarda belediye memnuniyetini %${target} düzeyine yükselt.`,
      ],
    };
    return trMap[category];
  }

  const enMap: Record<AdvisorCategory, string[]> = {
    repair: [
      `Damaged buildings in ${region} sit offline. Send repair crews right away.`,
      `Fire scars in ${region} weigh on morale — inspect and restore the block.`,
      `Restore damaged structures in ${region} to resume full civic services.`,
      `Public safety board urges immediate repairs across ${region}.`,
      `Drafting hall flagged broken masonry in ${region}; patch every plot.`,
      `Bring damaged buildings in ${region} back into active service.`,
    ],
    connectivity: [
      `Isolated plots in ${region} lack main road access. Link every road network.`,
      `Residents in ${region} cannot reach avenues — connect stranded buildings.`,
      `Delivery wagons stalled near ${region}; extend roads to reconnect all lots.`,
      `Clear the grid lock: link unconnected structures in ${region} to the main hub.`,
      `Road survey found stranded blocks in ${region}. Build a connecting street.`,
      `Tie every isolated lot in ${region} back into the primary road grid.`,
    ],
    parks: [
      `Homes in ${region} have no nearby park. Plant green space for families.`,
      `Avenues around ${region} need shade — zone ${count} new park(s) nearby.`,
      `Neighbors in ${region} are asking for pocket parks to walk their dogs.`,
      `Green commission recommends ${count} cedar park(s) serving ${region}.`,
      `Give households in ${region} room to breathe with fresh parkland.`,
      `Civic petition from ${region}: establish peaceful park benches close by.`,
    ],
    pollution: [
      `Factory soot near ${region} is hurting homes. Offset smog and lift joy to ${target}%.`,
      `Buffer industrial haze around ${region} with parks or services until morale hits ${target}%.`,
      `Residents in ${region} report smokestack odor; raise district happiness to ${target}%.`,
      `Relocate noisy stacks or cheer ${region} households back up to ${target}% joy.`,
      `Environmental audit flagged ${region} blocks — steady city joy at ${target}%.`,
      `Clear the gloom hanging over ${region} neighborhoods to reach ${target}% morale.`,
    ],
    service_power: [
      `Blocks in ${region} sit outside grid power coverage. Build a Power station.`,
      `Engineers noted unpowered shops near ${region}; add generation nearby.`,
      `Extend electrical service into ${region} to raise zone output.`,
      `Steady voltage in ${region} requires another neighborhood Power Plant.`,
      `Keep lights burning cleanly across ${region} with expanded power capacity.`,
      `Power survey spotted dark blocks in ${region} — construct a station within 5 tiles.`,
    ],
    service_fire: [
      `Buildings in ${region} lack Fire coverage. Station a brigade nearby.`,
      `Protect timber roofs in ${region} with a new neighborhood Fire Station.`,
      `Insurance board asks for firehouse coverage over ${region}.`,
      `Reduce fire hazard across ${region} by adding a station within 4 tiles.`,
      `Volunteers in ${region} are ready — build them a Fire Station.`,
      `Shield ${region} avenues against outbreaks with an active Fire Station.`,
    ],
    service_school: [
      `Families in ${region} commute far for class. Build a neighborhood School.`,
      `Education board highlights overcrowding gaps near ${region}; open a School.`,
      `Young citizens in ${region} await local classrooms to speed town growth.`,
      `Place a School covering ${region} homes to brighten prospects.`,
      `Parents across ${region} petitioned town hall for an accessible School.`,
      `Boost family attraction in ${region} with a dedicated Schoolhouse.`,
    ],
    service_police: [
      `Merchants in ${region} request night patrols. Open a Police Station.`,
      `Establish civic order across ${region} avenues with precinct coverage.`,
      `Commerce near ${region} will flourish with local safety patrols.`,
      `Place a Police precinct within 5 tiles of busy ${region} avenues.`,
      `Safety review points to patrol gaps around ${region}.`,
      `Give ${region} neighborhoods dependable day-and-night policing.`,
    ],
    service_hospital: [
      `Housing capacity in ${region} is maxed out without a nearby Hospital.`,
      `Open a medical clinic serving ${region} to raise residential density.`,
      `Health council prioritizes clinic access for households in ${region}.`,
      `Keep ${region} citizens thriving with modern Hospital coverage.`,
      `Doctors advise constructing a Hospital within 5 tiles of ${region}.`,
      `Expand medical care into ${region} to support high-density living.`,
    ],
    commercial: [
      `Retail demand is rising — open ${count} more Commercial shopfront(s).`,
      `Hungry commuters need corner stores; expand Commercial zoning by ${count}.`,
      `Artisans want storefronts. Add ${count} shop(s) along busy avenues.`,
      `Chamber of Commerce calls for ${count} new retail block(s) to circulate trade.`,
      `Boost daily municipal revenue with ${count} fresh storefront build(s).`,
      `Satisfy bustling avenue shoppers by zoning ${count} Commercial lot(s).`,
    ],
    residential: [
      `Jobs await workers — zone ${count} more Residential lot(s).`,
      `Housing registry sees warm inquiries; add ${count} cozy House plot(s).`,
      `Grow the tax base steadily with ${count} road-linked family home(s).`,
      `Welcoming gates stand ready for ${count} additional residential block(s).`,
      `Meet newcomer shelter demand by plating ${count} more houses.`,
      `Keep workshops staffed by adding ${count} residential parcel(s).`,
    ],
    industrial: [
      `Shops need wholesale freight — site ${count} Factory lot(s) away from homes.`,
      `Strengthen the supply chain with ${count} properly buffered Factory unit(s).`,
      `Manufacturing demand calls for ${count} more clean-spaced Industrial plot(s).`,
      `Export goods from the harbor by opening ${count} workshop(s) well clear of cottages.`,
      `Diversify city revenues with ${count} additional Industrial enterprise(s).`,
      `Meet merchant wholesale orders through ${count} new factory floor(s).`,
    ],
    population: [
      `Expand housing and services to reach ${targetStr} citizens.`,
      `Census office aims for ${targetStr} island inhabitants this term.`,
      `Grow CityVerse steadily until population clears ${targetStr}.`,
      `Attract new households across town to cross ${targetStr} residents.`,
      `Balanced jobs and parks will welcome ${targetStr} citizens.`,
      `Steer civic expansion past the ${targetStr}-citizen mark.`,
    ],
    money: [
      `Maintain a healthy surplus and grow treasury reserves to $${targetStr}.`,
      `Comptroller seeks $${targetStr} in reserves for civic projects.`,
      `Balance taxes and upkeep cleanly until the vault holds $${targetStr}.`,
      `Build fiscal resilience — reach a $${targetStr} municipal balance.`,
      `Keep trade moving smoothly until treasury hits $${targetStr}.`,
      `Set aside $${targetStr} in municipal capital before expanding further.`,
    ],
    happiness: [
      `Delight citizens across the island and lift overall morale to ${target}%.`,
      `Balance parks, gentle taxes, and services to reach ${target}% joy.`,
      `Neighborhood satisfaction gauge targets ${target}% city happiness.`,
      `Tune civic harmony upward until happiness stands at ${target}%.`,
      `Give residents quiet green spaces and fair taxes for ${target}% approval.`,
      `Raise municipal goodwill across all blocks to ${target}%.`,
    ],
  };
  return enMap[category];
};

export const formatAdvisorDirective = (
  baseText: string,
  chainStep: number,
  locale: Locale = loadLocale(),
): string =>
  locale === 'tr'
    ? `${baseText} (Talimat #${chainStep})`
    : `${baseText} (Directive #${chainStep})`;

export const getFallbackNewsPool = (
  day: number,
  population: number,
  money: number,
  locale: Locale = loadLocale(),
): { text: string; type: 'positive' | 'neutral' }[] => {
  const pop = Math.floor(population).toLocaleString();
  const cash = Math.floor(money).toLocaleString();
  if (locale === 'tr') {
    return [
      { text: `Gün ${day}: yerel fırında rekor kuyruk bildirildi.`, type: 'positive' },
      { text: `Belediye açıklaması: ${pop} sakin ve artmaya devam ediyor.`, type: 'positive' },
      { text: `Hazine bakiyesi $${cash} düzeyinde.`, type: 'neutral' },
      { text: `Meclis yeni kâğıt tramvay duraklarının rengini tartışıyor.`, type: 'neutral' },
    ];
  }
  return [
    { text: `Day ${day}: local bakery reports record queues.`, type: 'positive' },
    { text: `${pop} residents and counting, says city hall.`, type: 'positive' },
    { text: `Treasury stands at $${cash}.`, type: 'neutral' },
    { text: `Council debates the color of new paper tramway stops.`, type: 'neutral' },
  ];
};

export const getMilestoneHeadlines = (
  tierName: string,
  day: number,
  population: number,
  money: number,
  locale: Locale = loadLocale(),
): string[] => {
  const pop = Math.floor(population).toLocaleString();
  const cash = Math.floor(money).toLocaleString();
  const localizedTier = localizeMilestoneName(tierName, locale);
  if (locale === 'tr') {
    return [
      `Özel Baskı — Gün ${day}: CityVerse ${localizedTier} statüsü kazandı (${pop} vatandaş)!`,
      `Belediye Çanları Çalıyor: Hazine $${cash} ile ${localizedTier} kademesine ulaşıldı.`,
      `Meclis ${localizedTier} ilanını duyurdu — çizim odasında yeni planlar açıldı.`,
    ];
  }
  return [
    `Special Edition — Day ${day}: CityVerse chartered as a ${localizedTier} (${pop} citizens)!`,
    `Civic Bells Ring: ${localizedTier} status reached with $${cash} in treasury.`,
    `Council Proclaims ${localizedTier}hood — new municipal blueprints unlocked at drafting hall.`,
  ];
};

export const getEventHeadlineLines = (
  type: 'fire' | 'festival' | 'strike',
  phase: 'start' | 'end' | 'repaired',
  loc: string,
  locale: Locale = loadLocale(),
): string[] => {
  const region = localizeRegion(loc, locale);
  if (locale === 'tr') {
    if (phase === 'repaired') {
      return [
        `Ustalar ${region} içindeki yangın hasarlı bloğu onardı.`,
        `${region} onarımları tamamlandı; faaliyet ve üretim yeniden başladı.`,
      ];
    }
    if (type === 'fire') {
      return phase === 'start'
        ? [
            `${region} alarmı: Yangın bir binaya hasar verdi — onarmak için incele veya yükselt!`,
            `Yapı yangını bir parseli devre dışı bıraktı; ${region} üzerinden duman yükseliyor.`,
          ]
        : [
            `İtfaiye ekipleri ${region} içindeki közleri söndürdü; yapısal inceleme sürüyor.`,
          ];
    }
    if (type === 'festival') {
      return [
        phase === 'start'
          ? 'Fener Festivali başladı! Dükkânlar +%25 ticaret kazanıyor, ada genelinde neşe yükseliyor.'
          : 'Festival fenerleri indirildi; esnaf hareketli tatil satışlarını sayıyor.',
      ];
    }
    return [
      phase === 'start'
        ? 'Atölyelerde İşçi Grevi başladı: Sanayi üretimi geçici olarak %40 düştü.'
        : 'Atölye temsilcileri ve meclis anlaştı; fabrika vardiyaları normale dönüyor.',
    ];
  }

  if (phase === 'repaired') {
    return [
      `Masons finish restoring the fire-damaged block in ${region}.`,
      `Repairs complete in ${region}; operations and output resume.`,
    ];
  }
  if (type === 'fire') {
    return phase === 'start'
      ? [
          `Alert in ${region}: Blaze damages a building — inspect or upgrade to repair!`,
          `Smoke rises over ${region} after a structural fire took a plot offline.`,
        ]
      : [
          `Fire crews contain embers in ${region}; structural inspection remains.`,
        ];
  }
  if (type === 'festival') {
    return [
      phase === 'start'
        ? `Lantern Festival begins! Shops enjoy +25% trade and spirits soar across the island.`
        : `Festival lanterns come down cleanly; merchants tally brisk holiday sales.`,
    ];
  }
  return [
    phase === 'start'
      ? `Labor Strike called in workshops: Industrial output drops 40% temporarily.`
      : `Workshop stewards and council reach accord; factory shifts normalize.`,
  ];
};

export const getBuildingHeadlineEntry = (
  type: BuildingType,
  day: number,
  population: number,
  loc: string,
  locale: Locale = loadLocale(),
): { type: 'positive' | 'neutral'; lines: string[] } | null => {
  const pop = Math.floor(population).toLocaleString();
  const region = localizeRegion(loc, locale);

  if (locale === 'tr') {
    const trByType: Partial<Record<BuildingType, { type: 'positive' | 'neutral'; lines: string[] }>> = {
      [BuildingType.Residential]: {
        type: 'positive',
        lines: [
          `Yeni aileler taşındıkça ${region} sokaklarına nakliye araçları giriyor.`,
          `Ustalar ${region} içinde yeni ahşap konutları tamamladı (nüfus ${pop}).`,
          `Gün ${day}: ${region} bölgesindeki yeni konut bloğu yerleşime açıldı.`,
        ],
      },
      [BuildingType.Commercial]: {
        type: 'positive',
        lines: [
          `Esnaf ${region} boyunca el boyaması tenteler asıyor.`,
          `${region} içinde köşe çarşısının açılış kurdelesi kesildi; yaya trafiği canlı.`,
          `Gün ${day}: Tüccarlar ${region} bölgesinde daha güçlü perakende cirosu bekliyor.`,
        ],
      },
      [BuildingType.Industrial]: {
        type: 'neutral',
        lines: [
          `${region} atölyelerinde vardiya başladı; yük araçları sıraya girdi.`,
          `${region} üzerinde fabrika bacaları yükseliyor — üretim artıyor, hava dumanlı.`,
          `Gün ${day}: Üretim loncası ${region} bölgesindeki tesislerini genişletti.`,
        ],
      },
      [BuildingType.Park]: {
        type: 'positive',
        lines: [
          `Taze sedir fidanları ${region} yürüyüş yollarına gölge veriyor.`,
          `Komşular ${region} içindeki yeni cep parkının taş banklarında buluşuyor.`,
          `Bu öğleden sonra ${region} yeşilliklerine ötücü kuşlar yerleşti.`,
        ],
      },
      [BuildingType.ParkPlayground]: {
        type: 'positive',
        lines: [
          `${region} içinde salıncaklar ve kum havuzu neşeyle açıldı.`,
          `Aileler ${region} yakınında kurulan yeni oyun parkını kutluyor.`,
        ],
      },
      [BuildingType.ParkFountain]: {
        type: 'positive',
        lines: [
          `Oyma taş çeşme ${region} alacakaranlığında parıldıyor.`,
          `Gün ${day}: Vatandaşlar ${region} çeşmesine şans parası atıyor.`,
        ],
      },
      [BuildingType.PowerPlant]: {
        type: 'positive',
        lines: [
          `${region} türbinleri devreye girdi, şehir şebekesi dengelendi.`,
          `Şebeke mühendisleri çevre blokları ${region} santraline bağladı.`,
        ],
      },
      [BuildingType.FireStation]: {
        type: 'positive',
        lines: [
          `${region} itfaiyesinin çanları parlıyor — tatbikatlar başladı.`,
          `Gönüllü ekip ${region} itfaiye garajında görevi devraldı.`,
        ],
      },
      [BuildingType.PoliceStation]: {
        type: 'positive',
        lines: [
          `${region} karakolundan gece devriyeleri göreve çıktı.`,
          `Esnaf ${region} bölgesine eklenen devriye memurlarını memnuniyetle karşıladı.`,
        ],
      },
      [BuildingType.School]: {
        type: 'positive',
        lines: [
          `${region} üzerinde okul zili çaldı; sabah kayıtları arttı.`,
          `${region} sınıfları kâğıt haritalar ve pirinç kürelerle doldu.`,
        ],
      },
      [BuildingType.Hospital]: {
        type: 'positive',
        lines: [
          `Şehir kliniği ${region} koğuşlarını açtı, bölge kapasitesi arttı.`,
          `Doktorlar ${region} bölgesindeki modern tıp kanadının kurdelesini kesti.`,
        ],
      },
    };
    return trByType[type] ?? null;
  }

  const enByType: Partial<Record<BuildingType, { type: 'positive' | 'neutral'; lines: string[] }>> = {
    [BuildingType.Residential]: {
      type: 'positive',
      lines: [
        `Moving vans pull into ${region} as new families arrive.`,
        `Carpenters top out fresh timber cottages in ${region} (pop ${pop}).`,
        `Day ${day}: New residential block in ${region} opens for occupancy.`,
      ],
    },
    [BuildingType.Commercial]: {
      type: 'positive',
      lines: [
        `Shopkeepers hang hand-lettered awnings along ${region}.`,
        `Ribbon cut on a corner market in ${region}; foot traffic brisk.`,
        `Day ${day}: Merchants expect stronger retail turnover in ${region}.`,
      ],
    },
    [BuildingType.Industrial]: {
      type: 'neutral',
      lines: [
        `Workshop shifts begin in ${region}; freight haulers line the curb.`,
        `Foundry stacks rise over ${region} — output climbs, air turns smoky.`,
        `Day ${day}: Manufacturing guild expands operations in ${region}.`,
      ],
    },
    [BuildingType.Park]: {
      type: 'positive',
      lines: [
        `Fresh cedar saplings shade footpaths across ${region}.`,
        `Neighbors gather on stone benches in ${region}'s new pocket park.`,
        `Songbirds settle into ${region} greenery this afternoon.`,
      ],
    },
    [BuildingType.ParkPlayground]: {
      type: 'positive',
      lines: [
        `Swings and sandbox open to cheers in ${region}.`,
        `Families celebrate the new playground built near ${region}.`,
      ],
    },
    [BuildingType.ParkFountain]: {
      type: 'positive',
      lines: [
        `Carved stone fountain sparkles at dusk in ${region}.`,
        `Day ${day}: Citizens toss lucky coins into the ${region} fountain.`,
      ],
    },
    [BuildingType.PowerPlant]: {
      type: 'positive',
      lines: [
        `Turbines hum online in ${region}, steadying municipal grid supply.`,
        `Grid engineers connect nearby blocks to ${region} station.`,
      ],
    },
    [BuildingType.FireStation]: {
      type: 'positive',
      lines: [
        `Firehouse bells gleam in ${region} — response drills begin.`,
        `Volunteer brigade mans the new ${region} fire engine bay.`,
      ],
    },
    [BuildingType.PoliceStation]: {
      type: 'positive',
      lines: [
        `Night patrols launch from ${region} precinct house.`,
        `Merchants welcome added beat officers stationed in ${region}.`,
      ],
    },
    [BuildingType.School]: {
      type: 'positive',
      lines: [
        `School bell rings over ${region}; morning enrollment surges.`,
        `Paper maps and brass globes fill classrooms in ${region}.`,
      ],
    },
    [BuildingType.Hospital]: {
      type: 'positive',
      lines: [
        `City clinic opens wards in ${region}, raising district capacity.`,
        `Doctors cut the ribbon on ${region}'s modern medical wing.`,
      ],
    },
  };
  return enByType[type] ?? null;
};

export interface AmbientHeadlineContext {
  day: number;
  population: number;
  money: number;
  taxRate: number;
  weather: 'sunny' | 'rainy' | 'snowy';
  commercialDemand: number;
  hasDamaged: boolean;
  damagedRegion: string;
  hasDisconnected: boolean;
  disconnectedRegion: string;
  hasPollution: boolean;
  pollutionRegion: string;
  hasParkless: boolean;
  parklessRegion: string;
  hasPowerGap: boolean;
  powerRegion: string;
}

export const getAmbientHeadlineCandidates = (
  ctx: AmbientHeadlineContext,
  locale: Locale = loadLocale(),
): { text: string; type: 'positive' | 'negative' | 'neutral' }[] => {
  const candidates: { text: string; type: 'positive' | 'negative' | 'neutral' }[] = [];
  const pop = Math.floor(ctx.population).toLocaleString();
  const cash = Math.floor(ctx.money).toLocaleString();

  if (locale === 'tr') {
    if (ctx.hasDamaged) {
      const r = localizeRegion(ctx.damagedRegion, locale);
      candidates.push(
        { text: `${r} içindeki hasarlı binalar belediye onarım ekiplerini bekliyor.`, type: 'negative' },
        { text: `Müfettişler başkanın ${r} onarımlarına bütçe ayırmasını istedi.`, type: 'negative' },
      );
    }
    if (ctx.hasDisconnected) {
      const r = localizeRegion(ctx.disconnectedRegion, locale);
      candidates.push(
        { text: `Ana yol bağlantısı olmayan teslimat araçları ${r} yakınında mahsur kaldı.`, type: 'negative' },
        { text: `${r} içindeki bağlantısız parseller karanlık ve atıl bekliyor.`, type: 'negative' },
      );
    }
    if (ctx.hasPollution) {
      const r = localizeRegion(ctx.pollutionRegion, locale);
      candidates.push(
        { text: `Yakın bacalardan çıkan is ${r} evlerinin üzerine çöküyor.`, type: 'negative' },
        { text: `${r} sakinleri sanayi çevresinde daha temiz tampon alanlar istiyor.`, type: 'negative' },
      );
    }
    if (ctx.hasParkless) {
      const r = localizeRegion(ctx.parklessRegion, locale);
      candidates.push(
        { text: `${r} aileleri gölgeli park bankı bulmak için uzun yol yürüyor.`, type: 'neutral' },
        { text: `Şehir bülteni ${r} içinde mahalle parkı eksikliğine dikkat çekti.`, type: 'neutral' },
      );
    }
    if (ctx.hasPowerGap) {
      const r = localizeRegion(ctx.powerRegion, locale);
      candidates.push({
        text: `Şebeke yarıçapı dışındaki ${r} bölgesinde voltaj düşüşleri bildirildi.`,
        type: 'neutral',
      });
    }
    if (ctx.taxRate >= 13) {
      candidates.push({
        text: `Mükellefler belediye kahvehanelerinde %${ctx.taxRate} vergi oranını tartışıyor.`,
        type: 'negative',
      });
    } else if (ctx.taxRate <= 7) {
      candidates.push({
        text: `Düşük %${ctx.taxRate} vergi oranı küçük esnaftan övgü topluyor.`,
        type: 'positive',
      });
    }
    if (ctx.weather === 'rainy') {
      candidates.push({
        text: `Kaygan kaldırımlar merkez kavşaklarda tramvay ve araçları yavaşlatıyor.`,
        type: 'neutral',
      });
    } else if (ctx.weather === 'snowy') {
      candidates.push({
        text: `Kar maket çatıları kapladı; soğuk dalgada fabrika üretimi %30 düştü.`,
        type: 'neutral',
      });
    }

    candidates.push(
      { text: `Gün ${ctx.day}: Nüfus sayımı ada genelinde ${pop} sakin kaydetti.`, type: 'positive' },
      { text: `Sabah feribotu kumlu dalgakırana sorunsuz yanaştı.`, type: 'positive' },
      { text: `Yerel fırın pişmiş toprak renginde ekşi mayalı ekmek çıkardı.`, type: 'positive' },
      { text: `Akşam fenercileri alacakaranlık çökmeden köşeleri kontrol ediyor.`, type: 'neutral' },
      { text: `Bu sabah hazine defteri $${cash} bakiye gösteriyor.`, type: 'neutral' },
      { text: `Müzisyenler merkez kavşak çeşmesinin çevresinde toplandı.`, type: 'positive' },
      { text: `Güvercinler belediye binası saçaklarında barışçıl bir oturma eylemi yapıyor.`, type: 'neutral' },
      { text: `Arşivciler CityVerse çizim odası için yeni sokak haritaları ciltliyor.`, type: 'neutral' },
      { text: `Kaldırım kafeleri açık ada gökyüzü altında yeni bez sandalyeler açtı.`, type: 'positive' },
      {
        text: `Esnaf ana caddede istikrarlı talep (${ctx.commercialDemand}) bildiriyor.`,
        type: ctx.commercialDemand >= 0 ? 'positive' : 'neutral',
      },
    );
    return candidates;
  }

  if (ctx.hasDamaged) {
    candidates.push(
      { text: `Damaged buildings in ${ctx.damagedRegion} await municipal repair crews.`, type: 'negative' },
      { text: `Inspectors urge mayor to fund repairs in ${ctx.damagedRegion}.`, type: 'negative' },
    );
  }
  if (ctx.hasDisconnected) {
    candidates.push(
      { text: `Delivery carts stranded near ${ctx.disconnectedRegion} without a main road link.`, type: 'negative' },
      { text: `Unconnected lots in ${ctx.disconnectedRegion} sit dark and unproductive.`, type: 'negative' },
    );
  }
  if (ctx.hasPollution) {
    candidates.push(
      { text: `Soot drifts onto homes in ${ctx.pollutionRegion} from nearby smokestacks.`, type: 'negative' },
      { text: `Citizens in ${ctx.pollutionRegion} ask for cleaner buffers around industry.`, type: 'negative' },
    );
  }
  if (ctx.hasParkless) {
    candidates.push(
      { text: `Families in ${ctx.parklessRegion} stroll miles seeking shaded park benches.`, type: 'neutral' },
      { text: `Civic column notes ${ctx.parklessRegion} lacks a neighborhood pocket park.`, type: 'neutral' },
    );
  }
  if (ctx.hasPowerGap) {
    candidates.push({
      text: `Voltage dips reported across ${ctx.powerRegion} outside grid radius.`,
      type: 'neutral',
    });
  }
  if (ctx.taxRate >= 13) {
    candidates.push({
      text: `Taxpayers debate the ${ctx.taxRate}% levy at town hall coffeeshops.`,
      type: 'negative',
    });
  } else if (ctx.taxRate <= 7) {
    candidates.push({
      text: `Low ${ctx.taxRate}% tax rate draws warm praise from small shopkeepers.`,
      type: 'positive',
    });
  }
  if (ctx.weather === 'rainy') {
    candidates.push({
      text: `Slick cobblestones slow tramcars and sedans across central intersections.`,
      type: 'neutral',
    });
  } else if (ctx.weather === 'snowy') {
    candidates.push({
      text: `Snow blankets model rooftops; factory freight output slips 30% in cold snap.`,
      type: 'neutral',
    });
  }

  candidates.push(
    { text: `Day ${ctx.day}: Census tallies ${pop} residents across island districts.`, type: 'positive' },
    { text: `Morning ferry docks smoothly along the sandy breakwater.`, type: 'positive' },
    { text: `Local bakery unveils terracotta-glazed sourdough loaves.`, type: 'positive' },
    { text: `Evening lamplighters test corners before dusk falls.`, type: 'neutral' },
    { text: `Treasury ledger stands at $${cash} this morning.`, type: 'neutral' },
    { text: `Musicians gather around the central intersection fountain.`, type: 'positive' },
    { text: `Pigeons stage peaceful sit-in on the town hall eaves.`, type: 'neutral' },
    { text: `Archivists bind fresh street maps for CityVerse's drafting room.`, type: 'neutral' },
    { text: `Sidewalk cafes set out fresh canvas chairs under clear island skies.`, type: 'positive' },
    {
      text: `Shopkeepers report steady demand (${ctx.commercialDemand}) on main avenue.`,
      type: ctx.commercialDemand >= 0 ? 'positive' : 'neutral',
    },
  );
  return candidates;
};
