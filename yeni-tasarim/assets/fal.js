/* Yerel kılçık falcısı: fotoğraf telefondan hiçbir yere gitmez.
   Kılçık oranı, kılçıkların yönü, tabağın dağınıklığı ve ışığa bakar;
   aynı fotoğraf hep aynı falı verir. Gemini yoksa ya da ulaşılamazsa devreye girer. */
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
      count: Math.max(3, Math.min(48, Math.round(ridge / 45)))
    };
  }

  const LEZZET = ["Hamsi Ekmek", "Sardalya Ekmek", "Mezgit Ekmek", "Kalamar Ekmek", "Midye Ekmek", "Çipura", "Levrek", "Sardalya Porsiyon", "Kalamar Porsiyon"];
  const SAYI = ["3", "7", "9", "11", "17", "21", "40"];
  const ASK = [
    "Kalbinde bir kıpırtı görüyorum; Ege rüzgârı gibi önce serin, sonra sıcak gelecek.",
    "Biri seni uzaktan izliyor, adının ilk harfi tabağın sağ tarafında saklı.",
    "Eski bir hesap kapanıyor, yerine tuzu kıvamında yeni bir muhabbet açılıyor.",
    "Gönlün bir limana yanaşmak istiyor; acele etme, dalga seni kendisi getirir.",
    "Bir mesaj gelecek, önce gülümseyeceksin sonra iki kere okuyacaksın.",
    "Aşkta şansın dönüyor; balık ağa nasıl girerse kısmet de öyle sessizce girer.",
    "Yanında oturan kişi sandığından daha çok önemsiyor seni, bir bak istersen.",
    "Kırgınlık çözülüyor; bir tatlı söz, bir çay, iş tamam."
  ];
  const PARA = [
    "Cebine üç vakte kadar beklenmedik bir para giriyor; harcamadan önce bir kere düşün.",
    "Bir iş kapısı aralanıyor, ama anahtarı sende değil; birine sor, söyleyecekler.",
    "Kazancın balık gibi: hızlı gelir, iyi tutmazsan kayar. Bu ay biraz kenara koy.",
    "Uzun zamandır beklediğin bir ödeme yolda, gecikse de geliyor.",
    "Yeni bir fikir var aklında; kılçıklar diyor ki çekinme, bir adım at.",
    "Bereket tabağının dibinde; elindekinin kıymetini bilirsen çoğalacak.",
    "Biriyle ortak bir iş konuşulacak, sözü yazıya dökmeden el sıkışma.",
    "Para konusunda içine doğan şey doğru; bu sefer kendi sesini dinle."
  ];
  const YOL = [
    "Bir yolculuk görünüyor, denize yakın bir yer.",
    "Kapın çalınacak, iyi haber getiren biri.",
    "Bir davet alacaksın, hayır deme; orada tanışacağın kişi işine yarayacak.",
    "Kaybettiğini sandığın bir şey çekmecede, şöyle bir ara.",
    "Yakında bir kutlama var, masada sen de olacaksın.",
    "Telefonun sabah erken çalacak, telaşlanma, hayırlı.",
    "Kısa bir kaçamak yapacaksın, dönüşte yüzün gülecek.",
    "Uzaklardan bir ses, eski bir dost seni anıyor."
  ];

  async function yerelFal(src) {
    const m = await measure(src);
    const r = seeded(m.seed);
    if (m.edgeRatio < 0.012 || m.brightness < 18) {
      return { ok: false, text: "Bu fotoğrafta kılçık göremedim canım. Tabağı aydınlıkta, biraz daha yakından çekip tekrar gönder." };
    }
    const lines = [];
    // 1. Tabağın hâli
    if (m.boneRatio < 0.006) lines.push("Tabağında kılçık az, demek ki balığı hakkını vererek yemişsin. Az kılçık, az dert demek; önümüzdeki günler hafif geçecek.");
    else if (m.spread > 0.32) lines.push(`Kılçıklar tabağa yayılmış, yaklaşık ${m.count} tane saydım. Kafan biraz dağınık bu aralar ama hepsi bir yere bağlanıyor.`);
    else lines.push(`Kılçıklar bir araya toplanmış, yaklaşık ${m.count} tane. Derli toplu bir insansın; aklındaki işi bitirmeye çok yakınsın.`);
    if (m.boneRatio >= 0.006) {
      // 2. Yön
      if (m.vertical) lines.push("Kılçıkların çoğu dikine duruyor: önünde açık bir yol var, yürümeye başladın bile.");
      else if (m.horizontal) lines.push("Kılçıklar yatık uzanmış: dinlenme zamanı. Biraz soluklan, deniz kenarında bir çay iyi gelir.");
      else lines.push("Kılçıklar çapraz düşmüş: iki seçenek arasında kalmışsın, ikisi de hayırlı ama birini seçmen lazım.");
      // 3. Denge
      if (m.balance > 0.18) lines.push("Ağırlık sağda toplanmış; bu gelecekten gelen bir haberin işareti.");
      else if (m.balance < -0.18) lines.push("Ağırlık solda toplanmış; geçmişten biri seni arıyor ya da bir anı tazeleniyor.");
      else lines.push("Kılçıklar dengeli dağılmış; içinde huzur var, bunu kimseye bozdurma.");
    }
    // 4-6. Aşk, para, yol
    lines.push("Aşkta: " + pick(ASK, r));
    lines.push("Parada: " + pick(PARA, r));
    lines.push((m.brightness > 140 ? "Güneşli bir günde: " : m.brightness < 80 ? "Akşam saatlerinde: " : "Yakında: ") + pick(YOL, r));
    // 7. Uğur
    lines.push(`Uğurlu sayın ${pick(SAYI, r)}, uğurlu lezzetin ${pick(LEZZET, r)}. ${m.warm > 15 ? "Kısmetin sıcak, kapın açık olsun!" : "Kısmetin serin ama sağlam, afiyet olsun!"}`);
    return { ok: true, text: lines.join("\n\n") };
  }

  window.yerelFal = yerelFal;
})();
