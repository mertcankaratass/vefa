// Sahibi: Akif (C: Yapay zekâ + içerik)
// Sadece METİN burada. Hangi durumda çıkacağı, süresi ve kritik olup olmadığı (mantık)
// Mahmut'un lib/adimlar.ts dosyasında.
//
// Dil: sakin, sıcak, sade. Yas dönemindeki birine yazıyoruz; acele ettirmiyoruz,
// korkutmuyoruz. "Siz" diye hitap ediyoruz.
//
// // TEYIT yazan her satır avukat / mali müşavir / ilgili kurum teyidi bekliyor
// (VEFA_PROJE.md bölüm 24). Teyit edilince yorum silinir.
//
// Hukukçu teyidi alınanlar (28.11.2026, iki ayrı görüş):
//   Reddi miras süresi ve mahkemesi (TMK 606/2, 609), vekaletle işlem ve özel yetki
//   (TBK 504), noterin daire dışında işlem yapması (Noterlik Kanunu 83), işçinin
//   kıdem tazminatının kanuni mirasçılara ödenmesi (1475 s. İş Kanunu 14).
//   Kaynak: TMK; Dural / Öz, Türk Özel Hukuku Cilt IV: Miras Hukuku.

import type { AdimKodu, AdimMetni } from "./tipler";

const E_DEVLET = "https://www.turkiye.gov.tr";

export const METINLER: Record<AdimKodu, AdimMetni> = {
  // ━━ İLK HAFTA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  VEKALET: {
    baslik: "Vekaletname alın", // tests/paylas.test.ts bu başlığı bekliyor
    aciklama:
      "İşleri yürüten kişi mirasçı değilse ya da mirasçılardan biri işlemlere gelemeyecekse, " +
      "mirasçıların noterden vekalet vermesi gerekir. Banka ve tapu işlemleri tüm mirasçıları " +
      "ya da vekillerini istediği için bu adım süreci en çok hızlandıran adımdır.",
    nereye: "Herhangi bir noter (yurt dışındaysa Türk konsolosluğu)",
    neGotur: ["Vekalet verenin kimliği", "Vekil olacak kişinin kimlik bilgileri"],
    online: false,
    ipucu:
      "Notere vekaletin hangi işler için olduğunu söyleyin: tapuyu devretmek ya da satmak gibi " +
      "işlemler için vekaletnamede bu yetkinin açıkça yazması gerekir. Notere gidemeyecek kadar " +
      "yaşlı ya da hasta biri için noter eve gelebilir. Yurt dışından vekalet haftalar sürebilir.",
  },

  MIRASCILIK: {
    baslik: "Mirasçılık belgesi alın",
    aciklama:
      "Banka, tapu, vergi ve işveren işlemlerinin hepsi bu belgeyle başlar. Mirasçılardan biri " +
      "ya da vekili herhangi bir notere gidip alabilir; belge genellikle aynı gün çıkar.", // TEYIT: aynı gün çıkması
    nereye: "Herhangi bir noter",
    neGotur: ["Kimlik", "Vefat edenin T.C. kimlik numarası", "Vekil gidiyorsa vekaletname"],
    online: false,
    ipucu:
      "Birkaç onaylı suret isteyin. Banka, tapu ve aracı kurum ayrı ayrı isteyebiliyor. " +
      "Vasiyetname varsa paylar değişebilir; bu durumda bir avukata danışın.", // TEYIT: vasiyetname varken noterin belge verip veremeyeceği
  },

  RISK: {
    baslik: "Borç durumunu görün",
    aciklama:
      "Vefat edenin kredi, kredi kartı ve diğer borç kayıtlarını Risk Merkezi raporuyla " +
      "görebilirsiniz. Mirası kabul edip etmeme kararını bu rapora bakarak vermek en sağlıklısı.",
    nereye: "e-Devlet (mirasçılar için Risk Merkezi raporu)", // TEYIT: hizmetin e-Devlet'teki güncel adı
    neGotur: [],
    online: true,
    link: E_DEVLET,
  },

  BANKA_SORGU: {
    baslik: "Hangi bankalarda hesap var, öğrenin",
    aciklama:
      "Mirasçılar, vefat edenin hangi bankalarda hesabı olduğunu e-Devlet üzerinden sorgulayabilir. " +
      "Ailenin bilmediği hesaplar da burada görünür.",
    nereye: "e-Devlet (mirasçılar için banka hesap sorgulama)", // TEYIT: hizmetin güncel adı
    neGotur: [],
    online: true,
    link: E_DEVLET,
  },

  YATIRIM_SORGU: {
    baslik: "Hisse ve yatırımları öğrenin",
    aciklama:
      "Hisse senetleri ve diğer yatırımlar bir aracı kurumdaki hesapta durur. Hangi kurumda " +
      "olduğunu bilmiyorsanız mirasçılar için yapılan varlık sorgusuyla öğrenebilirsiniz.",
    nereye: "Aracı kurum ya da bankanın yatırım birimi (MKK varlık sorgusu)", // TEYIT: mirasçının MKK / e-Devlet üzerinden sorgulama yolu
    neGotur: ["Mirasçılık belgesi", "Kimlik"],
    online: false,
  },

  ISVEREN_ISCI: {
    baslik: "İşverene başvurun: tazminat ve son maaş",
    aciklama:
      "İşçi olarak çalışan biri vefat ettiğinde kıdem tazminatı, son maaşı ve kullanılmamış " +
      "yıllık izin ücreti yasal mirasçılara ödenir. Aileler bu hakları çoğu zaman bilmiyor.", // Kıdem: 1475 s. İş K. 14 (teyitli). İzin ücreti: TEYIT
    nereye: "İşverenin insan kaynakları birimi",
    neGotur: ["Mirasçılık belgesi", "Mirasçıların kimlikleri", "Mirasçıların IBAN bilgileri"],
    online: false,
    ipucu: "Toplu iş sözleşmesinde ayrıca ölüm yardımı olabilir. Sendikaya da sormanızı öneririz.",
  },

  ISVEREN_MEMUR: {
    baslik: "Kuruma başvurun: ölüm yardımı ve ikramiye",
    aciklama:
      "Memur olarak çalışan biri vefat ettiğinde ölüm yardımı ve emekli ikramiyesi işlemleri " +
      "çalıştığı kurum üzerinden yürür.", // TEYIT: memur ölüm yardımı ve ikramiye işleyişi
    nereye: "Kurumun personel (insan kaynakları) birimi",
    neGotur: ["Mirasçılık belgesi", "Mirasçıların kimlikleri", "Mirasçıların IBAN bilgileri"],
    online: false,
  },

  KAZA_AVUKAT: {
    baslik: "Kaza kaynaklı haklar için bir avukata danışın",
    aciklama:
      "Vefat bir iş ya da trafik kazası sonucu olduysa aileye ek haklar ve tazminatlar doğabilir. " +
      "Bunlar kişiye göre değiştiği için bir avukatla konuşmak en doğrusu.",
    nereye: "Avukat (gerekirse baro adli yardım bürosu)", // TEYIT: adli yardım yönlendirmesi uygun mu
    neGotur: ["Kaza tutanağı ya da iş kazası kaydı", "Ölüm belgesi"],
    online: false,
  },

  // ━━ İLK 3 AY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  REDDI_MIRAS: {
    baslik: "Reddi miras gerekiyor mu, karar verin",
    aciklama:
      "Borçlar mirastaki varlıklardan fazlaysa, mirası reddederek borçları üstlenmekten " +
      "kurtulabilirsiniz. Süre 3 aydır ve ölümü ve mirasçı olduğunuzu öğrendiğiniz günden " +
      "başlar; çoğu ailede bu, vefat tarihidir. Mirasçı olduğunuzu daha sonra öğrendiyseniz " +
      "süre o günden başlar. Varlıklar borçlardan fazlaysa genelde gerekmez. " +
      "Kararı bir avukatla birlikte verin.", // TMK 606/2 (teyitli)
    nereye: "Vefat edenin son yerleşim yerindeki sulh hukuk mahkemesi", // TMK 609 (teyitli)
    neGotur: ["Dilekçe (sözlü beyan da yapılabilir)", "Kimlik", "Ölüm belgesi"],
    online: false,
    ipucu: "Önce Risk Merkezi raporunu görün. Karar vermek için acele etmeyin, ama süreyi de kaçırmayın.",
  },

  CENAZE_ODENEGI: {
    baslik: "Cenaze ödeneğine başvurun",
    aciklama:
      "Sigortalı çalışan ya da emekli biri vefat ettiğinde SGK cenaze ödeneği öder. " +
      "Kendiliğinden ödenmez, başvuru yapmanız gerekir.", // TEYIT: başvuru şartı ve hak sahipleri
    nereye: "SGK il müdürlüğü ya da sosyal güvenlik merkezi",
    neGotur: ["Kimlik", "Cenaze masraflarını gösteren belge (varsa)", "IBAN"],
    online: false,
  },

  DUL_AYLIGI: {
    baslik: "Dul aylığına başvurun",
    aciklama:
      "Hayattaki eşe ölüm aylığı bağlanabilir. Bu aylık siz başvurmadıkça bağlanmaz, " +
      "bu yüzden listenin unutulmaması gereken adımlarından biri.",
    nereye: "e-Devlet ya da SGK sosyal güvenlik merkezi",
    neGotur: ["Eşin kimliği", "IBAN"],
    online: true,
    link: E_DEVLET,
    ipucu: "Aylık, başvurunun ardından bağlandığı için erken başvurmak iyi olur.", // TEYIT: aylığın başvuruyu izleyen aybaşından başlaması
  },

  YETIM_AYLIGI: {
    baslik: "Yetim aylığına başvurun",
    aciklama:
      "18 yaşından küçük ya da okumaya devam eden çocuklara aylık bağlanabilir. " + // TEYIT: yaş ve öğrenim şartları
      "Bu aylık da başvuru yapılmadıkça bağlanmaz.",
    nereye: "e-Devlet ya da SGK sosyal güvenlik merkezi",
    neGotur: ["Çocuğun kimliği", "Okuyorsa öğrenci belgesi", "IBAN"],
    online: true,
    link: E_DEVLET,
  },

  ANNE_BABA_AYLIGI: {
    baslik: "Anne-babaya aylık bağlanabilir mi, öğrenin",
    aciklama:
      "Eşi ve çocuğu olmayan birinin anne ya da babasına, geliri belli bir sınırın altındaysa " +
      "ölüm aylığı bağlanabilir. Şartları kişiye göre değiştiği için SGK'ya sormanız gerekir.", // TEYIT: gelir sınırı ve diğer şartlar
    nereye: "SGK sosyal güvenlik merkezi",
    neGotur: ["Anne ya da babanın kimliği", "IBAN"],
    online: false,
  },

  HAYAT_SIGORTASI: {
    baslik: "Krediye bağlı hayat sigortasını sorun",
    aciklama:
      "Konut ya da ihtiyaç kredisi çekilirken çoğu zaman bir hayat sigortası yapılır. " +
      "Böyle bir sigorta varsa kalan kredi borcu sigortadan kapanabilir.",
    nereye: "Krediyi veren banka",
    neGotur: ["Ölüm belgesi", "Mirasçılık belgesi"],
    online: false,
    ipucu: "Bankaya özellikle sorun; kendiliğinden haber verilmeyebiliyor.",
  },

  BES: {
    baslik: "Bireysel emeklilik (BES) birikimini sorun",
    aciklama:
      "Vefat edenin bireysel emeklilik birikimi varsa, lehtarlara ya da mirasçılara ödenir.", // TEYIT: lehtar / mirasçı ayrımı, devlet katkısının durumu
    nereye: "Emeklilik şirketi",
    neGotur: ["Ölüm belgesi", "Mirasçılık belgesi", "IBAN"],
    online: false,
    ipucu: "Hangi şirkette olduğunu bilmiyorsanız e-Devlet'te BES bilgilerine bakılabilir.", // TEYIT: mirasçının bu sorguyu yapabilmesi
  },

  ABONELIK_DEVIR: {
    baslik: "Abonelikleri devredin",
    aciklama:
      "Evde yaşamaya devam eden biri olduğu için elektrik, su, doğalgaz ve internet " +
      "aboneliklerini kapatmayın; evde kalan kişinin adına devredin.",
    nereye: "Elektrik, su, doğalgaz ve internet şirketleri",
    neGotur: ["Ölüm belgesi", "Yeni abonenin kimliği"],
    online: false,
  },

  ABONELIK_KAPAT: {
    baslik: "Abonelikleri kapatın",
    aciklama:
      "Evde kimse kalmıyorsa elektrik, su, doğalgaz ve internet aboneliklerini kapatabilirsiniz. " +
      "Böylece faturalar birikmez.",
    nereye: "Elektrik, su, doğalgaz ve internet şirketleri",
    neGotur: ["Ölüm belgesi", "Mirasçılık belgesi"],
    online: false,
  },

  HAT_DIJITAL: {
    baslik: "Telefon hattı ve dijital hesaplar",
    aciklama:
      "Telefon hattını kapatabilir ya da bir aile üyesine devredebilirsiniz. E-posta ve sosyal " +
      "medya hesapları için ilgili şirketlerin vefat başvuru sayfaları var.",
    nereye: "GSM şirketi ve dijital hizmet sağlayıcıları",
    neGotur: ["Ölüm belgesi", "Mirasçılık belgesi"],
    online: false,
    ipucu: "Hattı kapatmadan önce bankaların SMS ile gönderdiği şifreleri düşünün; bazı işlemler o numaraya bağlı olabilir.",
  },

  // ━━ 4. AYA KADAR ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  VERASET_BEYANNAMESI: {
    baslik: "Veraset ve intikal vergisi beyannamesi verin",
    aciklama:
      "Mirasa kalan ev, araç, hisse ve banka hesapları vergi dairesine bildirilir. " +
      "Türkiye'de yaşayan mirasçılar için süre, vefattan itibaren 4 aydır. " + // TEYIT: VİVK md. 9
      "Yurt dışında yaşayan bir mirasçı için süre farklıdır (6 ay olabilir).", // TEYIT
    nereye: "Vefat edenin bağlı olduğu vergi dairesi", // TEYIT: yetkili vergi dairesi ve internetten verilebilmesi
    neGotur: ["Mirasçılık belgesi", "Varlıkların listesi (tapu, ruhsat, banka dökümleri)"],
    online: false,
    ipucu: "Vergi çıkıp çıkmayacağı mirasçılara göre değişir. Bir mali müşavirle hesaplamanızı öneririz.",
  },

  // ━━ SONRA (ilişik kesme yazısından sonra) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ILISIK_KESME: {
    baslik: "Vergi dairesinden ilişik kesme yazısı alın",
    aciklama:
      "Bankalar, aracı kurumlar ve tapu, mirası aktarmadan önce genellikle vergi dairesinden " +
      "bu yazıyı ister. Yazı, beyanname verildikten sonra alınır.",
    nereye: "Beyannameyi verdiğiniz vergi dairesi",
    neGotur: ["Beyanname", "Mirasçılık belgesi", "Kimlik"],
    online: false,
    ipucu: "Küçük tutarlarda bankalar yazı istemeyebilir; bankanıza sorun.", // TEYIT: tutar istisnası
  },

  BANKA_PARA: {
    baslik: "Banka hesaplarını mirasçılara aktarın",
    aciklama:
      "Hesaptaki para, tüm mirasçılar ya da vekilleri bankaya başvurduğunda mirasçılara " +
      "paylarına göre aktarılır.",
    nereye: "Hesabın bulunduğu banka şubesi",
    neGotur: ["Mirasçılık belgesi", "İlişik kesme yazısı", "Mirasçıların kimlikleri", "Varsa vekaletname"],
    online: false,
  },

  ARACI_KURUM: {
    baslik: "Hisseleri aktarın ya da satın",
    aciklama:
      "Hisse senetleri mirasçıların yatırım hesaplarına aktarılabilir ya da satılıp " +
      "parası paylaştırılabilir.",
    nereye: "Hisselerin bulunduğu aracı kurum",
    neGotur: ["Mirasçılık belgesi", "İlişik kesme yazısı", "Mirasçıların kimlikleri", "Varsa vekaletname"],
    online: false,
  },

  TAPU: {
    baslik: "Tapuyu mirasçılar adına geçirin",
    aciklama:
      "Ev ya da arsa, mirasçılar adına paylarıyla tescil edilir. İsterseniz sonrasında " +
      "satış ya da paylaşma işlemleri yapılabilir.",
    nereye: "Tapu müdürlüğü (Web Tapu üzerinden randevu alınır)", // TEYIT: randevu sisteminin güncel adı
    neGotur: [
      "Mirasçılık belgesi",
      "İlişik kesme yazısı",
      "Mirasçıların kimlikleri",
      "Vekil gidiyorsa taşınmaz için özel yetkili vekaletname", // TBK 504 (teyitli)
    ],
    online: false,
  },

  ARAC: {
    baslik: "Aracı devredin ya da satın",
    aciklama:
      "Araç mirasçılar adına tescil edilir ya da satılır. Trafik sigortası ve kaskoyu da " +
      "güncellemeyi unutmayın.",
    nereye: "Noter",
    neGotur: ["Mirasçılık belgesi", "Ruhsat", "Mirasçıların kimlikleri", "Varsa vekaletname"],
    online: false,
  },
};
