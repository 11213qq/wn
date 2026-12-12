/* Yerel kılçık falcısı: fotoğraf telefondan hiçbir yere gitmez.
   Kılçık oranı, kılçıkların yönü, tabağın dağınıklığı ve ışığa bakar;
   her basışta yeni bir fal yazılır. Gemini yoksa ya da ulaşılamazsa devreye girer. */
(() => {
  const pick = (list, r) => list[Math.floor(r() * list.length) % list.length];

  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  }

  function loadImage(src) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => fail(new Error("Fotoğraf okunamadı."));
      img.src = src;
    });
  }

  async function measure(src) {
    const img = await loadImage(src);
    const N = 192;
    const c = document.createElement("canvas");
    c.width = c.height = N;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, N, N);
    const px = g.getImageData(0, 0, N, N).data;
    const lum = new Float32Array(N * N);
    let sum = 0, warm = 0, hash = 2166136261;
    for (let i = 0; i < N * N; i++) {
      const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2];
      const l = 0.299 * r + 0.587 * gg + 0.114 * b;
      lum[i] = l; sum += l; warm += r - b;
      hash = Math.imul(hash ^ (l >> 3), 16777619);
    }
    const avg = sum / (N * N);
    // Kılçık = çevresinden açık, ince çizgi (sırt). Tabak kenarı gibi basamaklar sayılmaz.
    let edges = 0, ridge = 0, vert = 0, horiz = 0, sx = 0, sy = 0, sxx = 0, syy = 0;
    const T = 10;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x, l = lum[i];
        if (Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + N] - lum[i - N]) > 38) edges++;
        const dh = l - Math.max(lum[i - 2], lum[i + 2]);
        const dv = l - Math.max(lum[i - 2 * N], lum[i + 2 * N]);
        if (dh > T || dv > T) {
          ridge++;
          if (dh > T && dv <= T) vert++;
          if (dv > T && dh <= T) horiz++;
          sx += x; sy += y; sxx += x * x; syy += y * y;
        }
      }
    }
    const area = (N - 4) * (N - 4);
    const mx = ridge ? sx / ridge : N / 2, my = ridge ? sy / ridge : N / 2;
    const vx = ridge ? sxx / ridge - mx * mx : 0, vy = ridge ? syy / ridge - my * my : 0;
    return {
      seed: hash >>> 0,
      brightness: avg,
      warm: warm / (N * N),
      edgeRatio: edges / area,
      boneRatio: ridge / area,
      vertical: vert > horiz * 1.3, horizontal: horiz > vert * 1.3,
      balance: (mx - N / 2) / (N / 2) * 2.5,
      upDown: (my - N / 2) / (N / 2) * 2.5,
      spread: Math.sqrt(Math.max(vx, 0) * Math.max(vy, 0)) / (N * N / 12),
      count: Math.max(3, Math.min(30, Math.round(ridge / 60)))
    };
  }

  const LEZZET = ["Hamsi Ekmek", "Sardalya Ekmek", "Mezgit Ekmek", "Kalamar Ekmek", "Midye Ekmek", "Çipura", "Levrek", "Sardalya Porsiyon", "Kalamar Porsiyon", "Midye Porsiyon", "Hamsi Porsiyon"];
  const SAYI = ["3", "5", "7", "9", "11", "13", "17", "21", "24", "33", "40"];
  const RENK = ["deniz mavisi", "limon sarısı", "mercan", "beyaz", "zeytin yeşili", "lacivert", "turuncu"];
  const GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

  const ACILIS = [
    "Hele bir bakayım tabağına…",
    "Kılçıklar konuşuyor, dinle bakalım…",
    "Ege'nin tuzu, denizin kokusu… Bak ne görüyorum:",
    "Balığın hakkını vermişsin, şimdi sıra falında.",
    "Gözlüklerimi takayım, kılçıklar ince iş…",
    "Hayırdır inşallah, tabakta neler var neler…"
  ];
  const AZ = [
    "Tabağında kılçık az kalmış; balığı hakkını vererek yemişsin. Az kılçık, az dert demek.",
    "Tertemiz bir tabak! Kısmetini sonuna kadar yiyen kısmetinden de yer.",
    "Kılçıkları bile saklamışsın sanki; sırrını kimseye vermeyen birisin."
  ];
  const YAYGIN = [
    "Kılçıklar tabağa yayılmış, yaklaşık {n} tane saydım. Kafan bu aralar biraz dağınık ama hepsi bir yere bağlanıyor.",
    "Yaklaşık {n} kılçık, tabağın dört bir yanında. Elin çok işte, ama hiçbiri yarım kalmayacak.",
    "Kılçıklar tabağın her köşesine dağılmış; {n} tane kadar. Çevren geniş, herkes seni arıyor.",
    "{n} kılçık sağa sola savrulmuş; içinde bir hareket var, yerinde duramıyorsun."
  ];
  const TOPLU = [
    "Kılçıklar bir araya toplanmış, yaklaşık {n} tane. Derli toplu birisin, aklındaki işi bitirmeye çok yakınsın.",
    "{n} kadar kılçık bir köşede kümelenmiş. Bir konuya kafayı takmışsın, çözüm yakın.",
    "Kılçıklar sıkı sıkı yan yana, yaklaşık {n} tane. Yanındakilerle bağın kuvvetli."
  ];
  const DIK = [
    "Kılçıkların çoğu dikine duruyor: önünde açık bir yol var, yürümeye başladın bile.",
    "Dik dik duran kılçıklar inada işaret; bu sefer inadın haklı çıkacak.",
    "Kılçıklar ayağa kalkmış gibi; bir müjde var, ayağa kalktıracak."
  ];
  const YATIK = [
    "Kılçıklar yatık uzanmış: dinlenme zamanı. Deniz kenarında bir çay iyi gelir.",
    "Yan yatmış kılçıklar sakinlik demek; fırtına geçti, liman görünüyor.",
    "Kılçıklar uzanıp yatmış, sen de biraz kendine vakit ayır."
  ];
  const CAPRAZ = [
    "Kılçıklar çapraz düşmüş: iki seçenek arasında kalmışsın, ikisi de hayırlı ama birini seçmen lazım.",
    "Kılçıklar birbirini kesiyor; yolun biriyle kesişecek, bu karşılaşma tesadüf değil.",
    "Çapraz kılçıklar bir düğüm gösteriyor; sabredersen kendiliğinden çözülecek.",
    "Kılçıklar oraya buraya bakıyor; kararsızsın ama içinden geçen doğru."
  ];
  const SAG = ["Ağırlık sağda toplanmış; gelecekten iyi bir haber geliyor.", "Kılçıklar sağa çekmiş; ileriye bakıyorsun, doğru yapıyorsun.", "Sağ taraf kalabalık; yakında yeni bir kapı açılacak."];
  const SOL = ["Ağırlık solda toplanmış; geçmişten biri seni anıyor.", "Kılçıklar sola kaçmış; eski bir mesele yeniden gündeme gelecek, bu sefer lehine.", "Sol taraf dolu; bir anı tazelenecek, gülümseteceksin."];
  const DENGE = ["Kılçıklar dengeli dağılmış; içinde huzur var, bunu kimseye bozdurma.", "Tabağın iki yanı da eşit; hakkını veren, hakkını alan birisin.", "Ne sağa ne sola; ortada duruyorsun, herkes sana danışacak."];

  const ASK = [
    "Kalbinde bir kıpırtı var; Ege rüzgârı gibi önce serin, sonra sıcak gelecek.",
    "Biri seni uzaktan izliyor, adının ilk harfi tabağın kenarında saklı.",
    "Eski bir hesap kapanıyor, yerine tuzu kıvamında yeni bir muhabbet açılıyor.",
    "Gönlün bir limana yanaşmak istiyor; acele etme, dalga seni kendisi getirir.",
    "Bir mesaj gelecek, önce gülümseyeceksin sonra iki kere okuyacaksın.",
    "Aşkta şansın dönüyor; balık ağa nasıl girerse kısmet de öyle sessizce girer.",
    "Yanında oturan kişi sandığından daha çok önemsiyor seni.",
    "Kırgınlık çözülüyor; bir tatlı söz, bir çay, iş tamam.",
    "Sana bakan gözler var, sen de bir kere başını kaldır.",
    "Gönül işlerinde bir sürpriz: hiç beklemediğin biri adım atacak.",
    "Bir sevdiğin seninle bir şey paylaşmak istiyor, cesaret bekliyor.",
    "Kalbinin kapısı aralık; giren de çıkan da hayırlı olacak.",
    "Aşkta işler limon gibi: biraz ekşi ama tadı tam yerinde.",
    "Bir şarkı duyacaksın, aklına hemen biri gelecek."
  ];
  const PARA = [
    "Cebine beklenmedik bir para giriyor; harcamadan önce bir kere düşün.",
    "Bir iş kapısı aralanıyor, anahtarı bir dostunda; sor, söyleyecek.",
    "Kazanç balık gibi: hızlı gelir, iyi tutmazsan kayar. Biraz kenara koy.",
    "Uzun zamandır beklediğin bir ödeme yolda, gecikse de geliyor.",
    "Aklındaki fikir için kılçıklar diyor ki: çekinme, bir adım at.",
    "Bereket tabağının dibinde; elindekinin kıymetini bilirsen çoğalacak.",
    "Biriyle ortak bir iş konuşulacak; sözü yazıya dökmeden el sıkışma.",
    "Para konusunda içine doğan şey doğru; bu sefer kendi sesini dinle.",
    "Bir alışveriş yapacaksın, pazarlık et; indirim senden yana.",
    "Borç verdiğin bir para geri dönüyor, hem de güler yüzle.",
    "İşte bir terfi ya da takdir kokusu var; emeğin görülüyor.",
    "Küçük bir şans oyunu değil, küçük bir birikim seni güldürecek.",
    "Masraflar biraz kabarık görünüyor ama ay sonu rahat."
  ];
  const HABER = [
    "Bir yolculuk görünüyor, denize yakın bir yer.",
    "Kapın çalınacak, iyi haber getiren biri.",
    "Bir davet alacaksın; hayır deme, orada tanışacağın kişi işine yarayacak.",
    "Kaybettiğini sandığın bir şey çekmecede, şöyle bir ara.",
    "Yakında bir kutlama var, masada sen de olacaksın.",
    "Telefonun sabah erken çalacak; telaşlanma, hayırlı.",
    "Kısa bir kaçamak yapacaksın, dönüşte yüzün gülecek.",
    "Uzaklardan bir ses, eski bir dost seni anıyor.",
    "Bir belge, bir imza işi var; sonucu senin lehine.",
    "Evine yeni bir eşya girecek, uğur getirecek.",
    "Bir sınav ya da görüşme varsa için rahat olsun, geçiyorsun.",
    "Yakın bir akraban sevindirici bir haber verecek."
  ];
  const EK = [
    "Sağlığında bir ferahlama var; bol su, bol deniz havası.",
    "Uykuların düzelecek, rüyanda deniz görürsen bil ki hayra.",
    "Evde küçük bir tartışma çıkabilir; ilk sen gülümse, gerisi kendiliğinden düzelir.",
    "Bir arkadaşın senden yardım isteyecek; elinden geleni yap, karşılığı katlanarak dönecek.",
    "Nazar var üzerinde; bir mavi boncuk iyi gelir.",
    "Bir hayvan dostu yolunu kesecek; sev onu, şans getirir.",
    "Bu hafta bir şey öğreneceksin, çok işine yarayacak."
  ];
  const KAPANIS = [
    "Kısmetin açık olsun, afiyet olsun!",
    "Fala inanma, falsız kalma derler; afiyetle!",
    "Gerisi kılçıklarda yazmıyor, onu da sen yaşa. Afiyet olsun!",
    "Ne gördüysem söyledim; hayırlısı olsun canım.",
    "Bir dahaki balıkta görüşürüz, kısmetin bol olsun!"
  ];

  let lastUsed = new Set();
  function freshPick(list, r) {
    const pool = list.filter(x => !lastUsed.has(x));
    const v = pick(pool.length ? pool : list, r);
    nowUsed.add(v);
    return v;
  }
  let nowUsed = new Set();
  let calls = 0;

  async function yerelFal(src) {
    const m = await measure(src);
    // fotoğraftan gelen tohum + her basışta değişen bir katkı: aynı fotoğrafa her seferinde yeni fal
    const r = seeded(m.seed ^ Math.imul(Date.now() & 0xffffff, 2654435761) ^ (++calls * 7919));
    if (m.edgeRatio < 0.012 || m.brightness < 18) {
      return { ok: false, text: "Bu fotoğrafta kılçık göremedim canım. Tabağı aydınlıkta, biraz daha yakından çekip tekrar gönder." };
    }
    nowUsed = new Set();
    const P = list => freshPick(list, r);
    const lines = [P(ACILIS)];
    if (m.boneRatio < 0.006) lines.push(P(AZ));
    else {
      lines.push(P(m.spread > 0.32 ? YAYGIN : TOPLU).replace("{n}", String(Math.max(3, m.count + Math.round((r() - 0.5) * 4)))));
      lines.push(P(m.vertical ? DIK : m.horizontal ? YATIK : CAPRAZ));
      lines.push(P(m.balance > 0.18 ? SAG : m.balance < -0.18 ? SOL : DENGE));
    }
    // aşk, para, haber sırası da karışsın
    const middle = [
      "Aşkta: " + P(ASK),
      "Parada: " + P(PARA),
      (m.brightness > 140 ? "Güneşli bir günde: " : m.brightness < 80 ? "Akşam saatlerinde: " : pick(["Yakında: ", "Bu hafta: ", "Üç vakte kadar: "], r)) + P(HABER)
    ];
    if (r() < 0.6) middle.push(P(EK));
    for (let i = middle.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [middle[i], middle[j]] = [middle[j], middle[i]]; }
    lines.push(...middle);
    const ugur = [
      `Uğurlu sayın ${pick(SAYI, r)}, uğurlu lezzetin ${pick(LEZZET, r)}.`,
      `Uğurlu günün ${pick(GUN, r)}, uğurlu rengin ${pick(RENK, r)}.`,
      `Uğurlu lezzetin ${pick(LEZZET, r)}; uğurlu rengin ${pick(RENK, r)}.`
    ];
    lines.push(pick(ugur, r) + " " + P(KAPANIS));
    lastUsed = nowUsed;
    return { ok: true, text: lines.join("\n\n") };
  }

  window.yerelFal = yerelFal;
})();
