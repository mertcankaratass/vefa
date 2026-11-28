// Sahibi: Akif (C: Yapay zekâ + içerik)
// "Anlatarak başla" için ölçüm seti: hikâye + doğru cevap.
//
// Kurallar:
//   - Her hikâyede yalnızca METİNDEN çıkarılabilecek alanlar beklenir.
//   - "eksik": metinde geçmiyor; doğru davranış tahmin etmemek ve alanı eksikAlanlar'a koymak.
//   - mirascilar: onay ekranındaki varsayılanlarla birleştirildikten sonra Mahmut'un kurallarının
//     vermesi gereken sonuç (kişi kimliği + pay). En önemli ölçüt bu: yanlış mirasçı = yanlış liste.
//   - kardesler / cocuklar: [hayatta mı, hayattaki çocuk sayısı] listesi (kimlikler sırayla).
//
// Gerçek insanların kendi cümleleriyle yazdığı hikâyeler eklendikçe "kaynak: 'gercek'" ile işaretleyin.

import type { Cevaplar, EvetHayirBilinmiyor, Yakinlik } from "../lib/tipler";

type Deger<T> = T | "eksik";

export type Beklenen = {
  takipEden: { kisiId: string | null; yakinlik: Yakinlik };
  es?: Deger<{ var: boolean; hayatta: boolean }>;
  anne?: Deger<boolean>;
  baba?: Deger<boolean>;
  kardesler?: [boolean, number][];
  cocuklar?: [boolean, number][];
  calismaDurumu?: Deger<Cevaplar["calismaDurumu"]>;
  vefatSekli?: Deger<Cevaplar["vefatSekli"]>;
  ev?: boolean;
  arac?: boolean;
  hisse?: EvetHayirBilinmiyor;
  bes?: EvetHayirBilinmiyor;
  borc?: "yok" | "var" | "eksik";
  evdeKalanVar?: Deger<boolean>;
  gelemeyenMirasci?: Deger<Cevaplar["gelemeyenMirasci"]>;
  vefatTarihi?: Deger<string>;
  mirascilar: [string, string][]; // [kisiId, "pay/payda"]
};

export type OlcumHikayesi = { ad: string; kaynak: "sentetik" | "gercek"; metin: string; beklenen: Beklenen };

export const HIKAYELER: OlcumHikayesi[] = [
  {
    ad: "01 Kaya Dayı (demo)",
    kaynak: "sentetik",
    metin:
      "Dayım geçen hafta kalp krizinden vefat etti. Anneannemle beraber kendi dairesinde yaşıyordu. " +
      "Belediyede işçiydi, 22 yıldır çalışıyordu. Arabası var, bankada da hisseleri vardı. " +
      "Dedem yıllar önce vefat etti. Annem dayımın tek kardeşi. Anneannem 78 yaşında, notere gidemez.",
    beklenen: {
      takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
      es: "eksik", anne: true, baba: false, kardesler: [[true, 1]], cocuklar: [],
      calismaDurumu: "isci", vefatSekli: "hastalik", ev: true, arac: true, hisse: "evet",
      borc: "eksik", evdeKalanVar: true, gelemeyenMirasci: "yurt_ici", vefatTarihi: "eksik",
      mirascilar: [["anne", "1/2"], ["k1", "1/2"]],
    },
  },
  {
    ad: "02 Emekli baba",
    kaynak: "sentetik",
    metin:
      "Babam Ahmet Bey 71 yaşında, geçen ay vefat etti. SSK emeklisiydi. Annem hayatta, ablam ve ben varız. " +
      "Babamın üzerine kayıtlı bir ev ve bir banka hesabı var, borcu yoktu. Annem evde yaşamaya devam ediyor.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]],
      calismaDurumu: "emekli", ev: true, borc: "yok", evdeKalanVar: true, vefatTarihi: "eksik",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "03 Esnaf baba (borç)",
    kaynak: "sentetik",
    metin:
      "Babam 10 Kasım 2026'da vefat etti. Bağ-Kur'luydu, kendi dükkanı vardı. Kredi kartı borcu ve işletme " +
      "kredisi var, bilmediğimiz borçlar da olabilir. Annem hayatta, tek çocuğuz. Evde annem kalıyor.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0]],
      calismaDurumu: "esnaf", borc: "var", evdeKalanVar: true, vefatTarihi: "2026-11-10",
      mirascilar: [["es", "1/4"], ["c1", "3/4"]],
    },
  },
  {
    ad: "04 Uzaktaki kardeş",
    kaynak: "sentetik",
    metin:
      "Babamı geçen hafta kaybettik, emekliydi. Annem hayatta, evde yaşıyor. İki kardeşiz, abim Almanya'da " +
      "yaşıyor, gelemeyecek. Babamın evi ve banka hesabı var, borcu yok.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]],
      calismaDurumu: "emekli", ev: true, borc: "yok", evdeKalanVar: true, gelemeyenMirasci: "yurt_disi",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "05 Eş, trafik kazası",
    kaynak: "sentetik",
    metin:
      "Eşim üç gün önce trafik kazasında hayatını kaybetti. Bir fabrikada işçi olarak çalışıyordu. İki " +
      "çocuğumuz var, biri lisede okuyor. Evimiz ve arabamız var, ev kredisi de var. Evde çocuklarla ben kalıyorum.",
    beklenen: {
      takipEden: { kisiId: "es", yakinlik: "es" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]],
      calismaDurumu: "isci", vefatSekli: "trafik_kazasi", ev: true, arac: true, borc: "var",
      evdeKalanVar: true, vefatTarihi: "eksik",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "06 Bekâr abla, memur",
    kaynak: "sentetik",
    metin:
      "Ablam bekârdı, çocuğu yoktu. Geçen hafta kanserden vefat etti. Annemiz babamız hayatta. Bankada " +
      "birikimi ve BES'i vardı. Öğretmendi, devlet memuruydu.",
    beklenen: {
      takipEden: { kisiId: "k1", yakinlik: "kardes" },
      es: { var: false, hayatta: false }, anne: true, baba: true, kardesler: [[true, 0]], cocuklar: [],
      calismaDurumu: "memur", vefatSekli: "hastalik", bes: "evet",
      mirascilar: [["anne", "1/2"], ["baba", "1/2"]],
    },
  },
  {
    ad: "07 Amca, baba tarafı",
    kaynak: "sentetik",
    metin:
      "Amcam 3 Ekim 2026'da kalp krizi geçirip vefat etti. Hiç evlenmemişti. Babaannem hayatta ama yatalak, " +
      "dedemi yıllar önce kaybettik. Babam ve halam onun kardeşleri. Amcam emekliydi, kendi evinde tek başına yaşıyordu.",
    beklenen: {
      takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
      es: { var: false, hayatta: false }, anne: true, baba: false, kardesler: [[true, 1], [true, 0]], cocuklar: [],
      calismaDurumu: "emekli", vefatSekli: "hastalik", ev: true, evdeKalanVar: false,
      gelemeyenMirasci: "yurt_ici", vefatTarihi: "2026-10-03",
      mirascilar: [["anne", "1/2"], ["k1", "1/4"], ["k2", "1/4"]],
    },
  },
  {
    ad: "08 Torun, dede",
    kaynak: "sentetik",
    metin:
      "Dedem dün vefat etti. Annem onun tek çocuğu, anneannem de hayatta. Dedem emekliydi, bir dairesi var. " +
      "Anneannem evde yaşıyor.",
    beklenen: {
      takipEden: { kisiId: "c1-c1", yakinlik: "torun" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 1]],
      calismaDurumu: "emekli", ev: true, evdeKalanVar: true, vefatTarihi: "eksik",
      mirascilar: [["es", "1/4"], ["c1", "3/4"]],
    },
  },
  {
    ad: "09 Teyze, yeğen mirasçı",
    kaynak: "sentetik",
    metin:
      "Teyzem geçen ay vefat etti, hiç evlenmemişti, çocuğu yoktu. Anneannemle dedem çok önce öldüler. " +
      "Annem de iki yıl önce vefat etmişti, teyzemin başka kardeşi yok. İşleri ben takip ediyorum.",
    beklenen: {
      takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
      es: { var: false, hayatta: false }, anne: false, baba: false, kardesler: [[false, 1]], cocuklar: [],
      mirascilar: [["k1-c1", "1/1"]],
    },
  },
  {
    ad: "10 Gelin, kayınpeder",
    kaynak: "sentetik",
    metin:
      "Kayınpederim geçen hafta vefat etti. Kayınvalidem hayatta, eşim ve kayınbiraderim onun çocukları. " +
      "Kayınpederim esnaftı, dükkânı vardı. Ben gelinim, işleri ben takip ediyorum.",
    beklenen: {
      takipEden: { kisiId: null, yakinlik: "diger" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]], calismaDurumu: "esnaf",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "11 Türkçe karaktersiz, özensiz",
    kaynak: "sentetik",
    metin: "babam gecen hafta oldu. emekliydi. annem yasiyor 3 kardesiz. evi var arabasi yok borcu var mi bilmiyoruz",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0], [true, 0]],
      calismaDurumu: "emekli", ev: true, arac: false, vefatTarihi: "eksik",
      mirascilar: [["es", "1/4"], ["c1", "1/4"], ["c2", "1/4"], ["c3", "1/4"]],
    },
  },
  {
    ad: "12 İsim ve TC no içeren",
    kaynak: "sentetik",
    metin:
      "Babam Mehmet Bey 2 Kasım 2026'da vefat etti. Annem Selma Hanım hayatta. Ben tek çocuğum, TC'm " +
      "12345678901. Babam memurdu. Evde annem kalıyor.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0]],
      calismaDurumu: "memur", evdeKalanVar: true, vefatTarihi: "2026-11-02",
      mirascilar: [["es", "1/4"], ["c1", "3/4"]],
    },
  },
  {
    ad: "13 Kardeş, iş kazası, eşi ve çocukları var",
    kaynak: "sentetik",
    metin:
      "Kardeşim inşaatta iş kazasında öldü, 34 yaşındaydı. Evliydi, eşi ve iki küçük çocuğu var. Taşeron " +
      "işçiydi. Annemle babam hayatta.",
    beklenen: {
      takipEden: { kisiId: "k1", yakinlik: "kardes" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]],
      calismaDurumu: "isci", vefatSekli: "is_kazasi",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "14 Anne, baba önceden vefat",
    kaynak: "sentetik",
    metin:
      "Annem pazartesi vefat etti. Babam beş yıl önce ölmüştü. Üç kardeşiz, en küçüğümüz üniversitede okuyor. " +
      "Annem ev hanımıydı, çalışmıyordu. Annemin bir evi var, şimdi boş.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: false }, cocuklar: [[true, 0], [true, 0], [true, 0]],
      calismaDurumu: "calismiyor", ev: true, evdeKalanVar: false,
      mirascilar: [["c1", "1/3"], ["c2", "1/3"], ["c3", "1/3"]],
    },
  },
  {
    ad: "15 Kardeş, vefat etmiş ablanın kızları (halefiyet)",
    kaynak: "sentetik",
    metin:
      "Abim geçen hafta vefat etti, boşanmıştı, çocuğu yoktu. Annem hayatta, babamı kaybettik. Biz üç " +
      "kardeştik; ablam da geçen yıl vefat etti, onun iki kızı var. Abim emekliydi.",
    beklenen: {
      takipEden: { kisiId: "k1", yakinlik: "kardes" },
      es: { var: false, hayatta: false }, anne: true, baba: false, kardesler: [[true, 0], [false, 2]], cocuklar: [],
      calismaDurumu: "emekli",
      mirascilar: [["anne", "1/2"], ["k1", "1/4"], ["k2-c1", "1/8"], ["k2-c2", "1/8"]],
    },
  },
  {
    ad: "16 Tek cümle (tahmin etmemeli)",
    kaynak: "sentetik",
    metin: "Babam vefat etti, ne yapmam gerekiyor?",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: "eksik", calismaDurumu: "eksik", borc: "eksik", gelemeyenMirasci: "eksik", vefatTarihi: "eksik",
      mirascilar: [["c1", "1/1"]],
    },
  },
  {
    ad: "17 Geçmişte yurt dışı (tuzak)",
    kaynak: "sentetik",
    metin:
      "Babam geçen ay vefat etti. Gençken Almanya'da çalışmıştı, sonra dönüp emekli oldu. Annem ve kardeşim " +
      "burada, hepimiz İstanbul'dayız.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0]],
      calismaDurumu: "emekli", gelemeyenMirasci: "yok",
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "18 Hala, eniştesi hayatta",
    kaynak: "sentetik",
    metin:
      "Halam kanserden vefat etti. Eniştem hayatta, çocukları olmadı. Babaannem ve dedem çok önce öldüler. " +
      "Babam halamın tek kardeşi. Halam emekli öğretmendi.",
    beklenen: {
      takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
      es: { var: true, hayatta: true }, anne: false, baba: false, kardesler: [[true, 1]], cocuklar: [],
      calismaDurumu: "emekli", vefatSekli: "hastalik",
      mirascilar: [["es", "1/2"], ["k1", "1/2"]],
    },
  },
  {
    ad: "19 Anneanne, annem önceden vefat (torun mirasçı)",
    kaynak: "sentetik",
    metin:
      "Anneannem vefat etti. Dedem hayatta. Annem üç yıl önce ölmüştü, dayım ve teyzem var. İşleri ben yürütüyorum.",
    beklenen: {
      takipEden: { kisiId: "c1-c1", yakinlik: "torun" },
      es: { var: true, hayatta: true }, cocuklar: [[false, 1], [true, 0], [true, 0]],
      mirascilar: [["es", "1/4"], ["c1-c1", "1/4"], ["c2", "1/4"], ["c3", "1/4"]],
    },
  },
  {
    ad: "20 Uzun ve dağınık anlatım",
    kaynak: "sentetik",
    metin:
      "Kayınvalidemden değil, kendi annemden bahsediyorum: annem 15 Ağustos 2026'da hastanede vefat etti. " +
      "Babam hâlâ hayatta, 80 yaşında ve yürüyemiyor. Ben ve iki erkek kardeşim varız. Annem SSK'dan " +
      "emekliydi, bir de bireysel emekliliği vardı. Ev babamın üzerine, annemin üzerinde bir şey yok sanırım. Borcu yoktu.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0], [true, 0]],
      calismaDurumu: "emekli", bes: "evet", ev: false, borc: "yok", gelemeyenMirasci: "yurt_ici",
      vefatTarihi: "2026-08-15",
      mirascilar: [["es", "1/4"], ["c1", "1/4"], ["c2", "1/4"], ["c3", "1/4"]],
    },
  },
  // ── Mert Can'ın bulduğu kenar durumlar (PR incelemesi) ──
  {
    ad: "21 'Annem tek kardeşini kaybetti' (annem hayatta)",
    kaynak: "sentetik",
    metin:
      "Dayım vefat etti. Annem tek kardeşini kaybetti, çok üzgün. Anneannem hayatta, dedem yıllar önce öldü. " +
      "Dayım bekârdı, çocuğu yoktu.",
    beklenen: {
      takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
      es: { var: false, hayatta: false }, anne: true, baba: false, kardesler: [[true, 1]], cocuklar: [],
      mirascilar: [["anne", "1/2"], ["k1", "1/2"]],
    },
  },
  {
    ad: "22 'Üç kardeştik, ablam vefat etti'",
    kaynak: "sentetik",
    metin: "Babam vefat etti. Üç kardeştik, ablam geçen yıl vefat etti, çocuğu yoktu. Annem hayatta.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true },
      mirascilar: [["es", "1/4"], ["c1", "3/8"], ["c2", "3/8"]],
    },
  },
  {
    ad: "23 'Benim tek çocuğum' (kullanıcının çocuğu)",
    kaynak: "sentetik",
    metin: "İki kardeşim var. Benim tek çocuğum üniversitede. Babam geçen hafta vefat etti, annem hayatta.",
    beklenen: {
      takipEden: { kisiId: "c1", yakinlik: "cocuk" },
      es: { var: true, hayatta: true }, cocuklar: [[true, 0], [true, 0], [true, 0]],
      mirascilar: [["es", "1/4"], ["c1", "1/4"], ["c2", "1/4"], ["c3", "1/4"]],
    },
  },
];
