/**
 * Seed data for FC Bars Issyk-Kul.
 * Squad, results and club history: bars-issykkul-fc.kg (squad 2026/27, results 2026, club page).
 * Head coach: open.kg / Wikipedia (Francesc Bonet, appointed 14 Jan 2026).
 * The club site lists most players by initial; full names come from a second source
 * (Wikipedia, Soccerway, Sofascore, FotMob) matched on number, position and age — see
 * scripts/full-names.json. Nothing here is invented — gaps stay empty for editors to fill.
 */

export type Loc = { ru: string; ky?: string; en: string };

export type SeedPlayer = {
  name: Loc;
  slug: string;
  number?: number;
  position: "GK" | "DF" | "MF" | "FW";
  age: number;
  isCaptain?: boolean;
  nationality?: string;
  previousClub?: string;
  note?: string;
};

const SRC = "bars-issykkul-fc.kg/ru/squad (2026/27)";
export const playerSource = SRC;

export const players: SeedPlayer[] = [
  {
    name: { ru: "Филип Ерич", en: "Filip Erić" },
    slug: "filip-eric",
    number: 1,
    position: "GK",
    age: 31,
    previousClub: "Мачва (Шабац)",
    nationality: "RS",
  },
  {
    name: { ru: "Айзар Акматов", en: "Ayzar Akmatov" },
    slug: "ayzar-akmatov",
    number: 34,
    position: "DF",
    age: 27,
  },
  {
    name: { ru: "Хайменн Ба-Траоре", en: "Haymenn Bah-Traoré" },
    slug: "haymenn-bah-traore",
    number: 21,
    position: "DF",
    age: 28,
    nationality: "TG",
  },
  {
    name: { ru: "Саид Дациев", en: "Said Datsiev" },
    slug: "said-datsiev",
    position: "DF",
    age: 20,
  },
  {
    name: { ru: "Валерий Кичин", en: "Valery Kichin" },
    slug: "valery-kichin",
    number: 3,
    position: "DF",
    age: 33,
    isCaptain: true,
    nationality: "KG",
  },
  {
    name: { ru: "Андриус Рукас", en: "Andrius Rukas" },
    slug: "andrius-rukas",
    number: 6,
    position: "DF",
    age: 29,
    previousClub: "Шинник (Ярославль)",
  },
  {
    name: { ru: "Бекжан Сагынбаев", en: "Bekzhan Sagynbaev" },
    slug: "bekzhan-sagynbaev",
    number: 79,
    position: "DF",
    age: 31,
  },
  {
    name: { ru: "Кайрат Жыргалбек уулу", en: "Kayrat Zhyrgalbek uulu" },
    slug: "kayrat-zhyrgalbek-uulu",
    number: 20,
    position: "DF",
    age: 32,
    nationality: "KG",
  },
  {
    name: { ru: "Недим Мекич", en: "Nedim Mekić" },
    slug: "nedim-mekic",
    number: 88,
    position: "MF",
    age: 30,
    nationality: "BA",
  },
  {
    name: { ru: "Альберт Торрас", en: "Albert Torras" },
    slug: "albert-torras",
    number: 16,
    position: "MF",
    age: 29,
  },
  {
    name: { ru: "Арген Жуматаев", en: "Argen Zhumataev" },
    slug: "argen-zhumataev",
    number: 7,
    position: "MF",
    age: 31,
    nationality: "KG",
  },
  {
    name: { ru: "Темур Чогадзе", en: "Temur Chogadze" },
    slug: "temur-chogadze",
    number: 9,
    position: "FW",
    age: 27,
  },
  {
    name: { ru: "Бека Кавтарадзе", en: "Beka Kavtaradze" },
    slug: "beka-kavtaradze",
    number: 15,
    position: "FW",
    age: 26,
    nationality: "GE",
  },
  {
    name: { ru: "Мирлан Мурзаев", en: "Mirlan Murzaev" },
    slug: "mirlan-murzaev",
    number: 99,
    position: "FW",
    age: 33,
    note: "Лучший бомбардир сезона-2025 (12 голов)",
  },
  {
    name: { ru: "Анхель Санчес", en: "Ángel Sánchez" },
    slug: "angel-sanchez",
    number: 12,
    position: "FW",
    age: 28,
    previousClub: "Ориуэла",
  },
  {
    name: { ru: "Эммануэль Ягр", en: "Emmanuel Yaghr" },
    slug: "emmanuel-yaghr",
    number: 10,
    position: "FW",
    age: 27,
  },
];

type Opp = { ru: string; en: string; short: string };
const opp = {
  bishkekCity: { ru: "Бишкек Сити", en: "Bishkek City", short: "БС" },
  muras: { ru: "Мурас Юнайтед", en: "Muras United", short: "МЮ" },
  toktogul: { ru: "Токтогул", en: "Toktogul", short: "ТОК" },
  abdishAta: { ru: "Абдыш-Ата", en: "Abdysh-Ata", short: "АА" },
  dordoi: { ru: "Дордой", en: "Dordoi", short: "ДОР" },
  ozgon: { ru: "Озгон", en: "Ozgon", short: "ОЗГ" },
  ilbirs: { ru: "Илбирс", en: "Ilbirs", short: "ИЛБ" },
  oshmu: { ru: "ОшМУ-Алдиер", en: "OshMU-Aldiyer", short: "ОШМ" },
  alay: { ru: "Алай", en: "Alay", short: "АЛА" },
  talant: { ru: "Талант", en: "Talant", short: "ТАЛ" },
  neftchi: { ru: "Нефтчи", en: "Neftchi", short: "НЕФ" },
  karaBalta: { ru: "Кара-Балта", en: "Kara-Balta", short: "КБ" },
  alga: { ru: "Алга", en: "Alga", short: "АЛГ" },
  asiaTalas: { ru: "Азия Талас", en: "Asia Talas", short: "АТ" },
  asiagoal: { ru: "Азиягол", en: "AsiaGoal", short: "АГ" },
} satisfies Record<string, Opp>;

export type SeedMatch = {
  date: string;
  opponent: Opp;
  isHome: boolean;
  scoreFor: number;
  scoreAgainst: number;
};

// Premier League 2026, newest first. Home/away and score as listed on the club's results page.
export const matches: SeedMatch[] = [
  { date: "2026-11-08", opponent: opp.bishkekCity, isHome: true, scoreFor: 2, scoreAgainst: 1 },
  { date: "2026-11-04", opponent: opp.muras, isHome: true, scoreFor: 2, scoreAgainst: 0 },
  { date: "2026-10-27", opponent: opp.toktogul, isHome: true, scoreFor: 3, scoreAgainst: 0 },
  { date: "2026-10-21", opponent: opp.abdishAta, isHome: true, scoreFor: 1, scoreAgainst: 0 },
  { date: "2026-10-16", opponent: opp.dordoi, isHome: true, scoreFor: 2, scoreAgainst: 1 },
  { date: "2026-10-12", opponent: opp.ozgon, isHome: false, scoreFor: 3, scoreAgainst: 1 },
  { date: "2026-10-08", opponent: opp.ilbirs, isHome: false, scoreFor: 3, scoreAgainst: 0 },
  { date: "2026-09-18", opponent: opp.oshmu, isHome: true, scoreFor: 2, scoreAgainst: 1 },
  { date: "2026-09-05", opponent: opp.alay, isHome: true, scoreFor: 6, scoreAgainst: 0 },
  { date: "2026-08-31", opponent: opp.talant, isHome: true, scoreFor: 1, scoreAgainst: 3 },
  { date: "2026-08-23", opponent: opp.neftchi, isHome: true, scoreFor: 4, scoreAgainst: 0 },
  { date: "2026-08-15", opponent: opp.karaBalta, isHome: false, scoreFor: 3, scoreAgainst: 1 },
  { date: "2026-08-07", opponent: opp.alga, isHome: true, scoreFor: 2, scoreAgainst: 1 },
  { date: "2026-08-02", opponent: opp.asiaTalas, isHome: false, scoreFor: 2, scoreAgainst: 2 },
  { date: "2026-07-24", opponent: opp.asiagoal, isHome: true, scoreFor: 2, scoreAgainst: 2 },
  { date: "2026-07-14", opponent: opp.muras, isHome: false, scoreFor: 2, scoreAgainst: 3 },
  { date: "2026-07-10", opponent: opp.asiagoal, isHome: false, scoreFor: 7, scoreAgainst: 3 },
  { date: "2026-07-06", opponent: opp.ilbirs, isHome: true, scoreFor: 4, scoreAgainst: 1 },
  { date: "2026-07-02", opponent: opp.asiaTalas, isHome: true, scoreFor: 3, scoreAgainst: 2 },
  { date: "2026-06-23", opponent: opp.alga, isHome: false, scoreFor: 1, scoreAgainst: 3 },
];

export const homeVenue: Loc = {
  ru: "«Ынтымак Арена», Каракол",
  ky: "«Ынтымак Арена», Каракол",
  en: "Yntymak Arena, Karakol",
};

export const coaches = [
  {
    name: { ru: "Франсеск Бонет", ky: "Франсеск Бонет", en: "Francesc Bonet" },
    role: { ru: "Главный тренер", ky: "Башкы машыктыруучу", en: "Head coach" },
    nationality: "ES",
    since: "2026-01-14",
    order: 1,
  },
  {
    name: { ru: "Канимет Аралбаев", ky: "Канимет Аралбаев", en: "Kanimet Aralbaev" },
    role: { ru: "Спортивный директор", ky: "Спорттук директор", en: "Sporting director" },
    nationality: "KG",
    order: 2,
  },
];

export const timeline: { date: string; highlight?: boolean; title: Loc; description: Loc }[] = [
  {
    date: "2024-12-01",
    title: { ru: "Основание клуба", ky: "Клубдун негизделиши", en: "Club founded" },
    description: {
      ru: "В конце 2024 года в Караколе появился футбольный клуб «Барс».",
      ky: "2024-жылдын аягында Караколдо «Барс» футбол клубу түзүлдү.",
      en: "FC Bars was founded in Karakol at the end of 2024.",
    },
  },
  {
    date: "2025-03-05",
    title: { ru: "Дебют в Премьер-лиге", ky: "Премьер-лигадагы дебют", en: "Premier League debut" },
    description: {
      ru: "Первый матч в чемпионате — поражение 0:3 от «Таланта».",
      ky: "Чемпионаттагы биринчи беттеш — «Таланттан» 0:3 эсебинде утулуу.",
      en: "First league match: a 0–3 defeat to Talant.",
    },
  },
  {
    date: "2025-03-29",
    title: { ru: "Первая победа", ky: "Биринчи жеңиш", en: "First win" },
    description: {
      ru: "1:0 над «Бишкек Сити» — первая победа в лиге.",
      ky: "«Бишкек Ситиди» 1:0 эсебинде жеңди — лигадагы биринчи жеңиш.",
      en: "1–0 against Bishkek City, the first league win.",
    },
  },
  {
    date: "2025-05-23",
    title: {
      ru: "Открытие «Ынтымак Арены»",
      ky: "«Ынтымак Арена» ачылды",
      en: "Yntymak Arena reopens",
    },
    description: {
      ru: "Первый матч на реконструированном стадионе в Караколе — победа 2:1 над «ОшГУ-Алдиер».",
      ky: "Караколдогу оңдолгон стадиондогу биринчи беттеш — «ОшМУ-Алдиерди» 2:1 эсебинде жеңди.",
      en: "First match at the rebuilt stadium in Karakol: a 2–1 win over OshMU-Aldiyer.",
    },
  },
  {
    date: "2025-08-14",
    title: {
      ru: "Начало серии из девяти побед",
      ky: "Тогуз жеңиштен турган серия",
      en: "Nine wins in a row",
    },
    description: {
      ru: "После поражения от «Нефтчи» команда выиграла девять матчей подряд до конца сезона, мячи 27:7.",
      ky: "«Нефтчиден» утулгандан кийин команда сезондун аягына чейин тогуз беттешти катары менен утту, голдор 27:7.",
      en: "After losing to Neftchi the team won its last nine matches, scoring 27 and conceding 7.",
    },
  },
  {
    date: "2025-11-08",
    highlight: true,
    title: {
      ru: "Чемпион Кыргызстана",
      ky: "Кыргызстандын чемпиону",
      en: "Champions of Kyrgyzstan",
    },
    description: {
      ru: "Победа 2:1 над «Талантом» в последнем туре. Дебютант лиги — чемпион: 26 матчей, 19 побед, 56 очков.",
      ky: "Акыркы турда «Талантты» 2:1 эсебинде жеңди. Лиганын жаңы катышуучусу — чемпион: 26 беттеш, 19 жеңиш, 56 упай.",
      en: "A 2–1 win over Talant on the final day. League newcomers become champions: 26 matches, 19 wins, 56 points.",
    },
  },
  {
    date: "2026-01-14",
    title: {
      ru: "Франсеск Бонет — главный тренер",
      ky: "Франсеск Бонет — башкы машыктыруучу",
      en: "Francesc Bonet appointed",
    },
    description: {
      ru: "Клуб назначил главным тренером Франсеска Бонета.",
      ky: "Клуб Франсеск Бонетти башкы машыктыруучу кылып дайындады.",
      en: "The club appointed Francesc Bonet as head coach.",
    },
  },
];

export const news: {
  slug: string;
  category: "team" | "matches" | "league" | "interview" | "academy";
  publishedAt: string;
  featured?: boolean;
  title: Loc;
  excerpt: Loc;
  body: string[];
  players?: string[];
}[] = [
  {
    slug: "sezon-2026-itogi",
    category: "matches",
    publishedAt: "2026-11-10T09:00:00.000Z",
    featured: true,
    title: {
      ru: "«Барс» завершил сезон-2026 победой над «Бишкек Сити»",
      ky: "«Барс» 2026-жылдын сезонун «Бишкек Ситиди» жеңүү менен аяктады",
      en: "Bars close the 2026 season with a win over Bishkek City",
    },
    excerpt: {
      ru: "2:1 дома на «Ынтымак Арене». В 20 матчах сезона — 15 побед, 2 ничьи и 3 поражения.",
      ky: "«Ынтымак Аренада» 2:1. Сезондун 20 беттешинде 15 жеңиш, 2 тең жана 3 утулуу.",
      en: "2–1 at home at Yntymak Arena. Fifteen wins, two draws and three defeats in 20 matches.",
    },
    body: [
      "Последний матч сезона «Барс» провёл дома и обыграл «Бишкек Сити» со счётом 2:1.",
      "В 20 сыгранных матчах команда одержала 15 побед, дважды сыграла вничью и трижды уступила. Разница мячей — 55:25.",
    ],
  },
  {
    slug: "frantsesk-bonet-glavnyy-trener",
    category: "team",
    publishedAt: "2026-01-14T09:00:00.000Z",
    title: {
      ru: "Франсеск Бонет назначен главным тренером",
      ky: "Франсеск Бонет башкы машыктыруучу болуп дайындалды",
      en: "Francesc Bonet named head coach",
    },
    excerpt: {
      ru: "Испанский специалист возглавил чемпиона Кыргызстана перед сезоном-2026.",
      ky: "Испаниялык адис 2026-жылдын сезонунун алдында Кыргызстандын чемпионун жетектеди.",
      en: "The Spanish coach takes charge of the Kyrgyz champions ahead of the 2026 season.",
    },
    body: [
      "Клуб объявил о назначении Франсеска Бонета главным тренером команды.",
      "Канимет Аралбаев, который довёл «Барс» до чемпионства в 2025 году, продолжает работу в клубе в роли спортивного директора.",
    ],
  },
  {
    slug: "afc-challenge-league",
    category: "league",
    publishedAt: "2025-11-20T09:00:00.000Z",
    title: {
      ru: "Чемпионство открыло дорогу в Лигу вызова АФК",
      ky: "Чемпиондук АФКнын Чакырык лигасына жол ачты",
      en: "Title earns a place in the AFC Challenge League",
    },
    excerpt: {
      ru: "«Барс» сыграет в Суперкубке Кыргызстана 2026 и в Лиге вызова АФК 2026/27.",
      ky: "«Барс» 2026-жылкы Кыргызстандын Суперкубогунда жана 2026/27 АФК Чакырык лигасында ойнойт.",
      en: "Bars will play in the 2026 Kyrgyz Super Cup and the 2026/27 AFC Challenge League.",
    },
    body: [
      "Победа в чемпионате-2025 дала клубу право сыграть в Суперкубке Кыргызстана 2026 года.",
      "Кроме того, «Барс» квалифицировался в Лигу вызова АФК сезона 2026/27.",
    ],
  },
  {
    slug: "kichin-kapitan",
    category: "team",
    publishedAt: "2025-11-12T09:00:00.000Z",
    title: {
      ru: "Валерий Кичин — капитан чемпионской команды",
      ky: "Валерий Кичин — чемпион команданын капитаны",
      en: "Valery Kichin, captain of the champions",
    },
    excerpt: {
      ru: "Капитан «Барса» — один из самых узнаваемых игроков страны. Лучший бомбардир сезона-2025 — Мирлан Мурзаев, 12 голов.",
      ky: "«Барстын» капитаны — өлкөнүн эң белгилүү оюнчуларынын бири. 2025-жылдын эң мыкты бомбардири — Мирлан Мурзаев, 12 гол.",
      en: "The Bars captain is one of the country's best-known players. Mirlan Murzaev was top scorer in 2025 with 12 goals.",
    },
    body: [
      "Капитанскую повязку в чемпионском сезоне носил Валерий Кичин.",
      "Лучшим бомбардиром команды в Премьер-лиге 2025 стал Мирлан Мурзаев — 12 забитых мячей.",
    ],
    players: ["valery-kichin", "mirlan-murzaev"],
  },
];
