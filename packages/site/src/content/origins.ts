import type { NativeName, StampPrint } from "@atlas-gourmand/ui";

/*
 * The places' and the dishes' own names — the same in every language of the site, because they are
 * the place's, not the reader's.
 *
 * - A stamp prints the visited country and region as a stamp struck there would: in their own
 *   language and script (« VIỆT NAM », « 日本 », « المغرب »). Under a script that isn't Latin, the
 *   country's English name follows as a second line (« JAPAN »), as on a real visa; a country with
 *   two official languages written in Latin letters prints both (« PERÚ » / « PIRUW »).
 * - A dish carries its name in its own language (`NativeName`): written under the name the page
 *   gives it whenever the two differ — « 비빔밥 · bibimbap », « Gazpacho » under « Gaspacho ».
 *
 * The page itself always writes a country or a city in the reader's language (`content/<lang>/`).
 */

/** A country as its stamps print it. */
interface StampCountry {
  name: string;
  lang: string;
  /** The second line: English under a script that isn't Latin, a co-official language, or the country an overseas region belongs to */
  alt?: string;
  altLang?: string;
}

/** Every country the journal has been to, by ISO 3166-1 alpha-2 code. */
export const STAMP_COUNTRIES: Record<string, StampCountry> = {
  AR: { name: "Argentina", lang: "es" },
  BR: { name: "Brasil", lang: "pt" },
  CN: { name: "中国", lang: "zh-Hans", alt: "China", altLang: "en" },
  ES: { name: "España", lang: "es" },
  ET: { name: "ኢትዮጵያ", lang: "am", alt: "Ethiopia", altLang: "en" },
  FR: { name: "France", lang: "fr" },
  // France's overseas regions are countries' rungs of their own (ADR 0016): their stamp prints
  // their name, and France's under it.
  GP: { name: "Guadeloupe", lang: "fr", alt: "France", altLang: "fr" },
  MQ: { name: "Martinique", lang: "fr", alt: "France", altLang: "fr" },
  GF: { name: "Guyane", lang: "fr", alt: "France", altLang: "fr" },
  RE: { name: "La Réunion", lang: "fr", alt: "France", altLang: "fr" },
  YT: { name: "Mayotte", lang: "fr", alt: "France", altLang: "fr" },
  GE: { name: "საქართველო", lang: "ka", alt: "Georgia", altLang: "en" },
  GR: { name: "Ελλάδα", lang: "el", alt: "Greece", altLang: "en" },
  IN: { name: "भारत", lang: "hi", alt: "India", altLang: "en" },
  IT: { name: "Italia", lang: "it" },
  JP: { name: "日本", lang: "ja", alt: "Japan", altLang: "en" },
  KR: { name: "대한민국", lang: "ko", alt: "South Korea", altLang: "en" },
  LA: { name: "ລາວ", lang: "lo", alt: "Laos", altLang: "en" },
  LB: { name: "لبنان", lang: "ar", alt: "Lebanon", altLang: "en" },
  MA: { name: "المغرب", lang: "ar", alt: "Morocco", altLang: "en" },
  MX: { name: "México", lang: "es" },
  NG: { name: "Nigeria", lang: "en" },
  NZ: { name: "New Zealand", lang: "en", alt: "Aotearoa", altLang: "mi" },
  PE: { name: "Perú", lang: "es", alt: "Piruw", altLang: "qu" },
  PF: { name: "Polynésie française", lang: "fr", alt: "Pōrīnetia Farāni", altLang: "ty" },
  PR: { name: "Puerto Rico", lang: "es" },
  PT: { name: "Portugal", lang: "pt" },
  TH: { name: "ประเทศไทย", lang: "th", alt: "Thailand", altLang: "en" },
  TN: { name: "تونس", lang: "ar", alt: "Tunisia", altLang: "en" },
  TT: { name: "Trinidad and Tobago", lang: "en" },
  US: { name: "United States", lang: "en" },
  VN: { name: "Việt Nam", lang: "vi" },
  ZA: { name: "South Africa", lang: "en", alt: "Suid-Afrika", altLang: "af" },
};

/** Every region the journal names, as its own language writes it — by region id. */
export const STAMP_REGIONS: Record<string, { name: string; lang: string }> = {
  "addis-ababa": { name: "አዲስ አበባ", lang: "am" },
  andalusia: { name: "Andalucía", lang: "es" },
  athens: { name: "Αθήνα", lang: "el" },
  avesnois: { name: "Avesnois", lang: "fr" },
  bangkok: { name: "กรุงเทพฯ", lang: "th" },
  beirut: { name: "بيروت", lang: "ar" },
  bologna: { name: "Bologna", lang: "it" },
  "cape-town": { name: "Cape Town", lang: "en" },
  fez: { name: "فاس", lang: "ar" },
  fukuoka: { name: "福岡", lang: "ja" },
  hanoi: { name: "Hà Nội", lang: "vi" },
  "ho-chi-minh-city": { name: "TP. Hồ Chí Minh", lang: "vi" },
  hue: { name: "Huế", lang: "vi" },
  isan: { name: "อีสาน", lang: "th" },
  kyoto: { name: "京都", lang: "ja" },
  lima: { name: "Lima", lang: "es" },
  lisbon: { name: "Lisboa", lang: "pt" },
  "luang-namtha": { name: "ຫຼວງນ້ຳທາ", lang: "lo" },
  "luang-prabang": { name: "ຫຼວງພະບາງ", lang: "lo" },
  madrid: { name: "Madrid", lang: "es" },
  marrakesh: { name: "مراكش", lang: "ar" },
  merida: { name: "Mérida", lang: "es" },
  "mexico-city": { name: "Ciudad de México", lang: "es" },
  "minas-gerais": { name: "Minas Gerais", lang: "pt" },
  naxos: { name: "Νάξος", lang: "el" },
  osaka: { name: "大阪", lang: "ja" },
  "port-of-spain": { name: "Port of Spain", lang: "en" },
  puebla: { name: "Puebla", lang: "es" },
  punjab: { name: "पंजाब", lang: "hi" },
  "rio-de-janeiro": { name: "Rio de Janeiro", lang: "pt" },
  rome: { name: "Roma", lang: "it" },
  rotorua: { name: "Rotorua", lang: "mi" },
  salta: { name: "Salta", lang: "es" },
  salvador: { name: "Salvador", lang: "pt" },
  "san-juan": { name: "San Juan", lang: "es" },
  seoul: { name: "서울", lang: "ko" },
  sichuan: { name: "四川", lang: "zh-Hans" },
  tahiti: { name: "Tahiti", lang: "ty" },
  tbilisi: { name: "თბილისი", lang: "ka" },
  texas: { name: "Texas", lang: "en" },
  tokyo: { name: "東京", lang: "ja" },
  tunis: { name: "تونس", lang: "ar" },
};

/**
 * What a stamp prints for a country and a region — the place's own names. A place the tables
 * don't know yet prints nothing of its own: the stamp falls back on the names the reader reads.
 */
export function stampPrint(countryCode: string, regionId?: string): StampPrint | undefined {
  const c = STAMP_COUNTRIES[countryCode.toUpperCase()];
  if (!c) return undefined;
  const r = regionId ? STAMP_REGIONS[regionId] : undefined;
  return {
    country: c.name,
    countryLang: c.lang,
    countryAlt: c.alt,
    countryAltLang: c.altLang,
    ...(r && { region: r.name, regionLang: r.lang }),
  };
}

/**
 * Each dish's name in its own language and script, with the scholarly romanization of a script
 * that isn't Latin — by recipe id. The card's `title` is the reader's name for it; this one is
 * written under it wherever the two differ.
 */
export const DISH_NAMES: Record<string, NativeName> = {
  "pho-bo": { name: "Phở bò", lang: "vi" },
  "pho-ga": { name: "Phở gà", lang: "vi" },
  "pho-chay": { name: "Phở chay", lang: "vi" },
  "pho-cuon": { name: "Phở cuốn", lang: "vi" },
  "bun-cha": { name: "Bún chả", lang: "vi" },
  "mole-poblano": { name: "Mole poblano", lang: "es" },
  "mrouzia-tagine": { name: "المروزية", lang: "ar", romanized: "al-mrūziyya" },
  moussaka: { name: "Μουσακάς", lang: "el", romanized: "mousakás" },
  ceviche: { name: "Ceviche clásico", lang: "es" },
  recaito: { name: "Recaíto", lang: "es" },
  "chadon-beni-sauce": { name: "Chadon beni sauce", lang: "en" },
  "laab-moo": { name: "ລາບໝູ", lang: "lo", romanized: "lāp mū" },
  "laab-kai": { name: "ລາບໄກ່", lang: "lo", romanized: "lāp kai" },
  "laab-ped": { name: "ລາບເປັດ", lang: "lo", romanized: "lāp pet" },
  "laab-pa": { name: "ລາບປາ", lang: "lo", romanized: "lāp pā" },
  "laab-tao-hu": { name: "ລາບເຕົ້າຮູ້", lang: "lo", romanized: "lāp tao hū" },
  "laab-ngua": { name: "ລາບງົວ", lang: "lo", romanized: "lāp ngūa" },
  "som-tam": { name: "ส้มตำ", lang: "th", romanized: "sôm tam" },
  "dam-toi": { name: "Dấm tỏi", lang: "vi" },
  bibimbap: { name: "비빔밥", lang: "ko", romanized: "bibimbap" },
  "dal-tadka": { name: "दाल तड़का", lang: "hi", romanized: "dāl taṛkā" },
  shakshuka: { name: "شكشوكة", lang: "ar", romanized: "šakšūka" },
  empanadas: { name: "Empanadas salteñas", lang: "es" },
  feijoada: { name: "Feijoada", lang: "pt" },
  "pastel-de-nata": { name: "Pastel de nata", lang: "pt" },
  "cacio-e-pepe": { name: "Cacio e pepe", lang: "it" },
  gazpacho: { name: "Gazpacho", lang: "es" },
  "shoyu-ramen": { name: "醤油ラーメン", lang: "ja", romanized: "shōyu rāmen" },
  "mapo-tofu": { name: "麻婆豆腐", lang: "zh-Hans", romanized: "mápó dòufu" },
  "jollof-rice": { name: "Jollof rice", lang: "en" },
  "doro-wat": { name: "ዶሮ ወጥ", lang: "am", romanized: "doro wäṭ" },
  "pao-de-queijo": { name: "Pão de queijo", lang: "pt" },
  "flamiche-au-maroilles": { name: "Flamiche au maroilles", lang: "fr" },
  "tacos-al-pastor": { name: "Tacos al pastor", lang: "es" },
  hummus: { name: "حمص بطحينة", lang: "ar", romanized: "ḥummuṣ bi-ṭaḥīna" },
  harira: { name: "الحريرة", lang: "ar", romanized: "al-ḥarīra" },
  "tom-kha-kai": { name: "ต้มข่าไก่", lang: "th", romanized: "tôm khàa kài" },
  "bacalhau-a-bras": { name: "Bacalhau à Brás", lang: "pt" },
  "gambas-al-ajillo": { name: "Gambas al ajillo", lang: "es" },
  kimchi: { name: "김치", lang: "ko", romanized: "gimchi" },
  "mango-lassi": { name: "आम लस्सी", lang: "hi", romanized: "ām lassī" },
  "ichigo-daifuku": { name: "いちご大福", lang: "ja", romanized: "ichigo daifuku" },
  "chili-con-carne": { name: "Chili con carne", lang: "es" },
  "poisson-cru": { name: "ʻIa ota", lang: "ty" },
  // The map's other dishes — places the journal went to, without a recipe yet.
  "banh-mi": { name: "Bánh mì", lang: "vi" },
  "cochinita-pibil": { name: "Cochinita pibil", lang: "es" },
  horiatiki: { name: "Χωριάτικη", lang: "el", romanized: "choriátiki" },
  "tonkotsu-ramen": { name: "豚骨ラーメン", lang: "ja", romanized: "tonkotsu rāmen" },
  okonomiyaki: { name: "お好み焼き", lang: "ja", romanized: "okonomiyaki" },
  manakish: { name: "مناقيش", lang: "ar", romanized: "manāqīš" },
  "ragu-alla-bolognese": { name: "Ragù alla bolognese", lang: "it" },
  bobotie: { name: "Bobotie", lang: "af" },
  khinkali: { name: "ხინკალი", lang: "ka", romanized: "khink’ali" },
  hangi: { name: "Hāngī", lang: "mi" },
};

/**
 * Each encyclopedia sheet's thing in its own language — by pantry ref (an ingredient) or by id (a
 * utensil): written under the sheet's title, which is the reader's name for it (« Coriandre longue »,
 * "Culantro" over « ngò gai »; « Couscoussier » over « كسكاس · kaskās »).
 */
export const SHEET_NAMES: Record<string, NativeName> = {
  culantro: { name: "ngò gai", lang: "vi" },
  "thai-basil": { name: "húng quế", lang: "vi" },
  cilantro: { name: "ngò rí", lang: "vi" },
  scallion: { name: "hành lá", lang: "vi" },
  "star-anise": { name: "hồi", lang: "vi" },
  "cinnamon-stick": { name: "quế", lang: "vi" },
  "black-cardamom": { name: "thảo quả", lang: "vi" },
  "fish-sauce": { name: "nước mắm", lang: "vi" },
  "sour-cassava-starch": { name: "polvilho azedo", lang: "pt-BR" },
  "sticky-rice-steamer": { name: "ຫວດ ແລະ ໝໍ້ນຶ້ງ", lang: "lo", romanized: "hūat læ mǭ nǖng" },
  molcajete: { name: "molcajete", lang: "es" },
  tagine: { name: "طاجين", lang: "ar", romanized: "ṭājīn" },
  krok: { name: "ครก", lang: "th", romanized: "khrok" },
  couscoussier: { name: "كسكاس", lang: "ar", romanized: "kaskās" },
  "noodle-basket": { name: "vợt trụng", lang: "vi" },
  padaek: { name: "ປາແດກ", lang: "lo", romanized: "pā dǣk" },
  "banana-flower": { name: "ໝາກປີ", lang: "lo", romanized: "māk pī" },
};
