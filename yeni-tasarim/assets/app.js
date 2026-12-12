(() => {
  const images = {
    "midye-ekmek": "./assets/urun-1.webp",
    "sardalya-ekmek": "./assets/urun-2.webp",
    "mezgit-ekmek": "./assets/urun-3.webp",
    "hamsi-ekmek": "./assets/urun-4.webp",
    "sardalya-porsiyon": "./assets/urun-5.webp",
    "mezgit-porsiyon": "./assets/porsiyon-mezgit.jpg",
    "kalamar-porsiyon": "./assets/porsiyon-kalamar.jpg",
    "midye-porsiyon": "./assets/porsiyon-midye.jpg",
    "salata": "./assets/urun-6.webp",
    "cipura": "./assets/urun-7.webp",
    "kalamar-ekmek": "./assets/urun-8.webp",
    "levrek": "./assets/urun-9.webp"
  };

  const products = [
    { name: "Sardalya Ekmek", price: 170, cat: "ekmek", img: "sardalya-ekmek", badge: "Çok satan", warm: true, desc: "Izgara sardalya, taze soğan, yeşillik, limon", allergen: "Balık" },
    { name: "Hamsi Ekmek", price: 170, cat: "ekmek", img: "hamsi-ekmek", desc: "Tava hamsi, yeşillik, taze soğan, limon", allergen: "Balık" },
    { name: "Mezgit Ekmek", price: 240, cat: "ekmek", img: "mezgit-ekmek", desc: "Çıtır mezgit fileto, yeşillik, limon", allergen: "Balık" },
    { name: "Kalamar Ekmek", price: 260, cat: "ekmek", img: "kalamar-ekmek", desc: "Kalamar tava, tarator sos, yeşillik", allergen: "Yumuşakça" },
    { name: "Midye Ekmek", price: 200, cat: "ekmek", img: "midye-ekmek", desc: "Midye tava, tarator sos, sıcak ekmek", allergen: "Yumuşakça" },
    { name: "Sardalya Porsiyon", price: 320, cat: "porsiyon", img: "sardalya-porsiyon", desc: "Tabakta ızgara sardalya, soğan, roka, limon", allergen: "Balık" },
    { name: "Hamsi Porsiyon", price: 320, cat: "porsiyon", img: "sardalya-porsiyon", desc: "Tabakta tava hamsi, roka, soğan, limon", allergen: "Balık" },
    { name: "Mezgit Porsiyon", price: 420, cat: "porsiyon", img: "mezgit-porsiyon", desc: "Tabakta mezgit tava, roka, kırmızı soğan, limon", allergen: "Balık" },
    { name: "Kalamar Porsiyon", price: 500, cat: "porsiyon", img: "kalamar-porsiyon", desc: "Tabakta kalamar tava, tarator sos, roka, limon", allergen: "Yumuşakça" },
    { name: "Midye Porsiyon", price: 340, cat: "porsiyon", img: "midye-porsiyon", desc: "Tabakta midye tava, tarator sos, yeşillik, limon", allergen: "Yumuşakça" },
    { name: "Çipura", price: 550, cat: "balik", img: "cipura", desc: "Izgara bütün çipura, yeşillik, limon", allergen: "Balık" },
    { name: "Levrek", price: 600, cat: "balik", img: "levrek", desc: "Izgara bütün levrek, yeşillik, limon", allergen: "Balık" },
    { name: "Salata", price: 170, cat: "salata", img: "salata", desc: "Mevsim yeşillikleri, domates, soğan, zeytinyağı ve limon", allergen: "" }
  ];

  const categories = [
    { id: "ekmek", label: "Ekmek arası" },
    { id: "porsiyon", label: "Porsiyonlar" },
    { id: "balik", label: "Izgara balıklar" },
    { id: "salata", label: "Salata" }
  ];

  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString("tr-TR") + " <span>₺</span>";
  const fmtPlain = n => n.toLocaleString("tr-TR") + "\u00a0₺";
  const normalize = s => s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
  const day = 86400000;
  const apiOrigin = document.querySelector('meta[name="yiyingari-api-origin"]')?.content || "";

  const store = {
    read(key, fallback) {
      try { return JSON.parse(localStorage.getItem("yiyingari." + key)) ?? fallback; }
      catch { return fallback; }
    },
    write(key, value) {
      try { localStorage.setItem("yiyingari." + key, JSON.stringify(value)); return true; }
      catch { return false; }
    }
  };

  let toastTimer;
  function toast(msg) {
    const el = $("yy-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* Live Counter Status */
  const liveStatusEl = $("live-status");
  if (liveStatusEl) {
    const h = new Date().getHours();
    liveStatusEl.textContent = (h >= 11 && h < 23)
      ? "Tezgâh açık · Günlük taze balık"
      : "Her gün 11:00 - 23:00 · Ege balık ekmek";
  }

  /* Masa Listem (Counter Ticket) */
  let tray = store.read("tray", {});
  let trayPrefs = store.read("prefs", []);
  let splitPeople = 1;
  const prefOptions = ["Soğansız", "Bol limon", "Acı sos", "Ekstra yeşillik"];

  function traySummary() {
    let count = 0, total = 0;
    Object.entries(tray).forEach(([idx, qty]) => {
      const p = products[Number(idx)];
      if (p && qty > 0) { count += qty; total += p.price * qty; }
    });
    return { count, total };
  }

  function saveTray() {
    store.write("tray", tray);
    const { count, total } = traySummary();
    document.querySelectorAll("[data-tray-count]").forEach(b => {
      b.dataset.count = String(count);
      b.textContent = count > 0 ? String(count) : "";
    });
    const bar = $("tray-float");
    if (bar) {
      $("tray-float-text").textContent = count + " ürün";
      $("tray-float-total").textContent = fmtPlain(total);
      bar.classList.toggle("show", count > 0);
      document.body.classList.toggle("has-tray", count > 0);
    }
    if ($("counter-list")) renderCounterIndex();
    if ($("menu-groups")) renderMenuPage();
    if ($("detail")?.open) syncDetailAddBtn();
  }

  function addToTray(index) {
    if (products[index]?.available === false) return;
    tray[index] = (tray[index] || 0) + 1;
    saveTray();
    toast(products[index].name + " masa listene eklendi");
  }

  function updateTrayQty(index, delta) {
    const next = (tray[index] || 0) + delta;
    if (next <= 0) delete tray[index];
    else tray[index] = next;
    saveTray();
  }

  function actionControlMarkup(p, index) {
    if (p.available === false) return `<span style="font-size:12.5px;font-weight:800;color:var(--accent)">Tükendi</span>`;
    const qty = tray[index] || 0;
    if (qty > 0) {
      return `<div class="card-stepper" aria-label="${p.name} adedi">
        <button type="button" data-dec="${index}" aria-label="${p.name} azalt">−</button>
        <span>${qty}</span>
        <button type="button" data-add="${index}" aria-label="${p.name} artır">+</button>
      </div>`;
    }
    return `<button class="add-btn" type="button" data-add="${index}" aria-label="${p.name} ekle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`;
  }

  /* HOME: Signature Interactive Enamel Counter Index + Sticky Plate Preview */
  let homeTab = "featured";
  let previewIdx = 0;
  const featuredIndices = [0, 1, 3, 4, 10, 11, 12];
  const homeTabList = [
    { id: "featured", label: "Tezgâh seçkisi" },
    { id: "ekmek", label: "Ekmek arası" },
    { id: "porsiyon", label: "Porsiyonlar" },
    { id: "balik", label: "Izgara balıklar" }
  ];

  function updatePlatePreview(index) {
    const stage = $("plate-stage");
    if (!stage || !products[index]) return;
    const changed = previewIdx !== index;
    previewIdx = index;
    const p = products[index];
    const imgEl = $("plate-img");
    if (changed && imgEl) {
      imgEl.classList.add("is-swapping");
      setTimeout(() => {
        imgEl.src = images[p.img];
        imgEl.alt = p.name;
        imgEl.classList.remove("is-swapping");
      }, 90);
    } else if (imgEl) {
      imgEl.src = images[p.img];
      imgEl.alt = p.name;
    }
    const photoBtn = $("plate-photo-btn");
    if (photoBtn) {
      photoBtn.dataset.item = String(index);
      photoBtn.setAttribute("aria-label", p.name + " afişini aç");
    }
    $("plate-name").textContent = p.name;
    $("plate-price").textContent = fmtPlain(p.price);
    $("plate-note").textContent = p.desc;
    $("plate-detail-btn").dataset.item = String(index);
    $("plate-add-btn").dataset.add = String(index);
    document.querySelectorAll(".counter-row").forEach(r => r.classList.toggle("is-preview", Number(r.dataset.rowIdx) === index));
  }

  function renderMobileStrip() {
    const strip = $("mobile-signature-strip");
    if (!strip) return;
    const pick = [0, 3, 8, 7, 10, 11];
    strip.innerHTML = pick.map(i => {
      const p = products[i];
      if (!p) return "";
      return `
        <button class="m-sig-card" type="button" data-item="${i}">
          <span class="m-sig-img"><img src="${images[p.img]}" alt="${p.name}" width="320" height="240" loading="lazy" decoding="async"></span>
          <span class="m-sig-meta">
            <strong>${p.name}</strong>
            <span>${fmtPlain(p.price)}</span>
          </span>
        </button>
      `;
    }).join("");
  }

  function renderHomeTabs() {
    const el = $("home-tabs");
    if (!el) return;
    el.innerHTML = homeTabList.map(t => `<button class="home-tab" type="button" data-home-tab="${t.id}" aria-pressed="${homeTab === t.id}">${t.label}</button>`).join("");
  }

  function renderCounterIndex() {
    const listEl = $("counter-list");
    if (!listEl) return;
    const indices = homeTab === "featured"
      ? featuredIndices
      : products.map((p, i) => ({ p, i })).filter(({ p }) => p.cat === homeTab).map(({ i }) => i);
    if (!indices.includes(previewIdx)) previewIdx = indices[0] ?? 0;

    listEl.innerHTML = indices.map((i) => {
      const p = products[i];
      const inTray = (tray[i] || 0) > 0;
      return `
        <li class="counter-row${inTray ? " in-tray" : ""}${i === previewIdx ? " is-preview" : ""}" data-row-idx="${i}">
          <span class="row-thumb-sm"><img src="${images[p.img]}" alt="" width="56" height="56" loading="lazy" decoding="async"></span>
          <button class="row-trigger" type="button" data-item="${i}">
            <span class="row-title">${p.name}</span>
            <span class="row-desc">${p.desc}</span>
          </button>
          <span class="row-price">${fmt(p.price)}</span>
          ${actionControlMarkup(p, i)}
        </li>
      `;
    }).join("");
    updatePlatePreview(previewIdx);
    renderMobileStrip();
  }

  if ($("home-tabs")) {
    $("home-tabs").addEventListener("click", e => {
      const b = e.target.closest("[data-home-tab]");
      if (!b) return;
      homeTab = b.dataset.homeTab;
      renderHomeTabs();
      renderCounterIndex();
    });
    renderHomeTabs();
  }

  if ($("counter-list")) {
    $("counter-list").addEventListener("mouseover", e => {
      const row = e.target.closest(".counter-row");
      if (row) updatePlatePreview(Number(row.dataset.rowIdx));
    });
    $("counter-list").addEventListener("focusin", e => {
      const row = e.target.closest(".counter-row");
      if (row) updatePlatePreview(Number(row.dataset.rowIdx));
    });
  }

  /* MENU PAGE (/menu.html) */
  let menuCat = new URLSearchParams(location.search).get("cat") || "all";
  let menuQuery = "";
  let menuSort = "default";

  const catIcons = {
    all: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>',
    ekmek: '<path d="M3 13c0-4 4-7 9-7s9 3 9 7v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M3 13h18M8 9.5l1.5 1.5M12 9l1.5 1.5M16 9.5l1.5 1.5"/>',
    porsiyon: '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v5M5 4v5M4 9v11M21 4c-1.5 1-2 3-2 5h2v11"/>',
    balik: '<path d="M2 12c3-5 9-7 14-4 2 1 3 2.5 4 4-1 1.5-2 3-4 4-5 3-11 1-14-4z"/><path d="M20 12l2-3v6zM8 12v.01M12 9c1 2 1 4 0 6"/>',
    salata: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M7 12c0-3 2-6 5-6s5 3 5 6M12 6v6M9 8c1 1 2 2 3 4"/>'
  };
  const catIcon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${catIcons[id]}</svg>`;

  function renderMenuFilters() {
    const el = $("menu-filters");
    if (!el) return;
    const tab = (id, label, cnt) => `<button class="mtab" type="button" data-menu-cat="${id}" aria-pressed="${menuCat === id}"><span class="mtab-ic">${catIcon(id)}</span><span class="mtab-label">${label}</span><span class="visually-hidden">, ${cnt} ürün</span></button>`;
    el.innerHTML = tab("all", "Tümü", products.length) + categories.map(c => tab(c.id, c.label, products.filter(p => p.cat === c.id).length)).join("");
  }

  function renderMenuPage() {
    const groupsEl = $("menu-groups");
    if (!groupsEl) return;
    let shown = 0;
    const qNorm = normalize(menuQuery.trim());
    const sortFn = (a, b) => menuSort === "asc" ? a.p.price - b.p.price : menuSort === "desc" ? b.p.price - a.p.price : a.i - b.i;

    groupsEl.innerHTML = categories.map(c => {
      if (menuCat !== "all" && menuCat !== c.id) return "";
      const items = products
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => p.cat === c.id && (!qNorm || normalize(p.name + " " + p.desc).includes(qNorm)))
        .sort(sortFn);
      if (!items.length) return "";
      shown += items.length;
      return `
        <section class="mgroup" aria-labelledby="cat-${c.id}">
          <header class="mgroup-head">
            <span class="mgroup-ic">${catIcon(c.id)}</span>
            <h2 id="cat-${c.id}">${c.label}</h2>
            <span class="mgroup-count">${items.length} çeşit</span>
          </header>
          <div class="mgrid">
            ${items.map(({ p, i }, idx) => {
              const soldOut = p.available === false;
              const eager = c.id === "ekmek" && idx < 4;
              const qty = tray[i] || 0;
              return `
                <article class="mcard${qty > 0 ? " in-tray" : ""}${soldOut ? " is-out" : ""}" style="--blob:${i % 4}">
                  <button class="mcard-plate" type="button" data-item="${i}" aria-label="${p.name} detaylarını gör">
                    <span class="mcard-state">${soldOut ? "Tükendi" : p.badge || "Mevcut"}</span>
                    <span class="mcard-price">${fmt(p.price)}</span>
                    <img src="${images[p.img]}" alt="" width="640" height="640" loading="${eager ? "eager" : "lazy"}"${idx === 0 && c.id === "ekmek" ? ' fetchpriority="high"' : ""} decoding="async">
                  </button>
                  <div class="mcard-body">
                    <h3 class="mcard-name">${p.name}</h3>
                    <p class="mcard-desc">${p.desc}</p>
                    <div class="mcard-foot">
                      <button class="mcard-more" type="button" data-item="${i}">İncele <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>
                      ${actionControlMarkup(p, i)}
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      `;
    }).join("");

    if ($("menu-count")) $("menu-count").textContent = shown + " lezzet";
    if ($("menu-empty")) $("menu-empty").hidden = shown !== 0;
  }

  if ($("menu-filters")) {
    $("menu-filters").addEventListener("click", e => {
      const b = e.target.closest("[data-menu-cat]");
      if (!b) return;
      menuCat = b.dataset.menuCat;
      renderMenuFilters();
      renderMenuPage();
    });
    renderMenuFilters();
  }
  $("menu-search")?.addEventListener("input", e => {
    menuQuery = e.target.value;
    if (menuQuery.trim() && menuCat !== "all") { menuCat = "all"; renderMenuFilters(); }
    renderMenuPage();
  });
  $("menu-sort")?.addEventListener("change", e => { menuSort = e.target.value; renderMenuPage(); });
  $("menu-reset")?.addEventListener("click", () => {
    menuCat = "all"; menuQuery = ""; menuSort = "default";
    if ($("menu-search")) $("menu-search").value = "";
    if ($("menu-sort")) $("menu-sort").value = "default";
    renderMenuFilters();
    renderMenuPage();
  });

  /* Product Detail Modal */
  let currentDetailIndex = 0;
  let lastTrigger = null;
  function syncDetailAddBtn() {
    const btn = $("detail-add");
    if (!btn) return;
    const p = products[currentDetailIndex];
    if (p?.available === false) { btn.disabled = true; btn.textContent = "Tükendi"; return; }
    btn.disabled = false;
    const qty = tray[currentDetailIndex] || 0;
    btn.textContent = qty > 0 ? `Listede: ${qty} adet (+1 ekle)` : "+ Masa listesine ekle";
  }

  function openDetail(index, triggerEl) {
    const dlg = $("detail");
    if (!dlg || !products[index]) return;
    lastTrigger = triggerEl || null;
    currentDetailIndex = index;
    const p = products[index];
    $("detail-name").textContent = p.name;
    if ($("detail-subtitle")) $("detail-subtitle").textContent = p.desc;
    $("detail-category").textContent = categories.find(c => c.id === p.cat)?.label || "";
    $("detail-price").innerHTML = fmt(p.price);
    $("detail-img").src = images[p.img];
    $("detail-img").alt = p.name;
    const more = dlg.querySelector(".poster-more");
    if (more) more.open = true;
    const facts = $("yy-product-facts");
    facts.children[1].textContent = p.cat === "ekmek"
      ? p.desc + ". Sos, garnitür ve ekmek türü için ekibe danışın."
      : p.desc + ". Garnitür, sos ve hazırlama biçimi için ekibe danışın.";
    const known = [p.allergen, p.cat === "ekmek" ? "Ekmek (glüten içerebilir)" : ""].filter(Boolean);
    facts.children[3].textContent = [...known, "Tam alerjen bilgisi için ekibe danışın."].join(" · ");

    // Illustrative per-serving data, pending a verified recipe analysis.
    const nutrition = [
      [520, 28, 54, 21], [540, 27, 55, 23], [610, 30, 62, 27],
      [640, 24, 66, 31], [580, 22, 60, 28], [460, 38, 12, 29],
      [490, 36, 18, 30], [560, 40, 25, 33], [620, 32, 35, 39],
      [510, 28, 30, 31], [480, 52, 8, 27], [440, 50, 8, 23], [180, 4, 16, 12]
    ][index];
    facts.children[4].textContent = "Örnek besin değerleri (1 porsiyon)";
    facts.children[5].innerHTML = `<div class="nutrition-grid">
      <span><strong>${nutrition[0]}</strong> kcal</span>
      <span><strong>${nutrition[1]} g</strong> Protein</span>
      <span><strong>${nutrition[2]} g</strong> Karbonhidrat</span>
      <span><strong>${nutrition[3]} g</strong> Yağ</span>
    </div><small class="nutrition-note">Örnek verilerdir; ölçülmüş veya doğrulanmış besin değerleri değildir.</small>`;

    const pairIdx = p.cat === "salata" ? 10 : 12;
    const pair = products[pairIdx];
    const pairBox = $("detail-pairing");
    if (pairBox && pair && pairIdx !== index) {
      pairBox.hidden = false;
      pairBox.innerHTML = `
        <div class="detail-pairing-left">
          <img src="${images[pair.img]}" alt="${pair.name}" width="44" height="44">
          <div>
            <small style="display:block;font-size:12px;font-weight:700;color:var(--cobalt)">Yanına çok yakışır</small>
            <strong>${pair.name} · ${fmtPlain(pair.price)}</strong>
          </div>
        </div>
        <button class="yy-btn" type="button" data-pair-add="${pairIdx}">+ Ekle</button>
      `;
      pairBox.querySelector("[data-pair-add]").onclick = () => addToTray(pairIdx);
    } else if (pairBox) {
      pairBox.hidden = true;
    }

    syncDetailAddBtn();
    dlg.showModal();
    document.body.style.overflow = "hidden";
  }

  $("detail-add")?.addEventListener("click", () => addToTray(currentDetailIndex));
  $("detail-share")?.addEventListener("click", async () => {
    const p = products[currentDetailIndex];
    if (!p) return;
    const text = `Yiyingari’de ${p.name} (${fmtPlain(p.price)}) — ${p.desc}`;
    const url = location.origin + "/";
    if (navigator.share) {
      try { await navigator.share({ title: p.name + " · Yiyingari", text, url }); return; }
      catch { /* fall through to copy */ }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast("Paylaşım mesajı kopyalandı"); }
    catch { toast(text); }
  });
  $("close-detail")?.addEventListener("click", () => $("detail").close());
  $("detail")?.addEventListener("click", e => { if (e.target === $("detail")) $("detail").close(); });
  $("detail")?.addEventListener("close", () => {
    document.body.style.overflow = "";
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
  });

  /* Delegated Global Clicks for Cards, Add, Dec, Detail */
  document.addEventListener("click", e => {
    const decBtn = e.target.closest("[data-dec]");
    if (decBtn) { e.stopPropagation(); updateTrayQty(Number(decBtn.dataset.dec), -1); return; }
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) { e.stopPropagation(); addToTray(Number(addBtn.dataset.add)); return; }
    const itemBtn = e.target.closest("[data-item]");
    if (itemBtn) { openDetail(Number(itemBtn.dataset.item), itemBtn); }
  });

  /* Interactive Dialog (#yy-dialog) */
  const dialog = $("yy-dialog");
  const content = $("yy-content");
  let cleanup = () => {};

  function showDialog(title, markup) {
    if (!dialog) return;
    cleanup();
    cleanup = () => {};
    $("yy-title").textContent = title;
    content.innerHTML = markup;
    if (!dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }
  }
  dialog?.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog?.addEventListener("close", () => { document.body.style.overflow = ""; cleanup(); cleanup = () => {}; });

  /* Masa & Sipariş */
  const TABLE_COUNT = 100;
  const TABLE_TTL = 6 * 3600000;
  const statusLabels = {
    yeni: "Alındı, sırada",
    hazirlaniyor: "Hazırlanıyor",
    serviste: "Masana geldi",
    kapandi: "Hesap kapandı",
    iptal: "İptal edildi"
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function getTable() {
    const saved = store.read("table", null);
    if (saved && saved.n >= 1 && saved.n <= TABLE_COUNT && saved.ts + TABLE_TTL > Date.now()) return saved.n;
    return null;
  }
  function setTable(n) {
    n = Number(n);
    if (Number.isInteger(n) && n >= 1 && n <= TABLE_COUNT) { store.write("table", { n, ts: Date.now() }); return n; }
    store.write("table", null);
    return null;
  }
  // Masadaki QR kod: .../menu.html?masa=12
  (() => {
    const q = new URLSearchParams(location.search).get("masa");
    if (q && setTable(q)) {
      const url = new URL(location.href);
      url.searchParams.delete("masa");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  })();

  let myOrders = store.read("orders", []).filter(o => o && o.id && o.token && o.created + day > Date.now());
  let orderOutbox = false;
  function saveMyOrders() { store.write("orders", myOrders.map(({ id, token, no, created }) => ({ id, token, no, created }))); }

  async function refreshMyOrders() {
    await Promise.all(myOrders.map(async o => {
      try {
        const res = await api("/api/orders/" + o.id, { headers: { Authorization: "Bearer " + o.token } });
        Object.assign(o, { status: res.status, items: res.items, total: res.total, table: res.table });
      } catch (err) {
        if (/bulunamadı/i.test(err.message)) o.gone = true;
      }
    }));
    myOrders = myOrders.filter(o => !o.gone);
    saveMyOrders();
  }

  function myOrdersMarkup() {
    const list = myOrders.filter(o => o.status).slice().reverse();
    if (!list.length) return "";
    return `
      <div class="order-box">
        <span class="pref-title">Siparişlerim</span>
        ${list.map(o => `
          <div class="order-row" data-status="${esc(o.status)}">
            <div>
              <strong>#${o.no} · Masa ${o.table}</strong>
              <div class="tray-line-price">${(o.items || []).map(x => `${x.qty}× ${esc(x.name)}`).join(", ")} · ${fmtPlain(o.total || 0)}</div>
            </div>
            <div class="order-status">
              <span class="order-pill">${statusLabels[o.status] || o.status}</span>
              ${o.status === "yeni" ? `<button type="button" class="order-cancel" data-cancel-order="${o.id}">İptal</button>` : ""}
            </div>
          </div>`).join("")}
      </div>`;
  }

  function tableMarkup(table) {
    if (table) {
      return `
        <div class="table-box">
          <span><span class="pref-title">Masan</span> <strong class="table-no">${table}</strong></span>
          <button type="button" class="order-cancel" id="table-change">Değiştir</button>
        </div>`;
    }
    return `
      <label class="table-box">
        <span class="pref-title">Masa numaran</span>
        <select id="table-select" class="sort-select" aria-label="Masa numarası">
          <option value="">Seç</option>
          ${Array.from({ length: TABLE_COUNT }, (_, i) => `<option value="${i + 1}">Masa ${i + 1}</option>`).join("")}
        </select>
      </label>`;
  }

  function callButtonsMarkup(table) {
    if (!table) return "";
    return `
      <div class="call-box">
        <button class="yy-btn" type="button" data-call="garson">Garson çağır</button>
        <button class="yy-btn" type="button" data-call="hesap">Hesabı iste</button>
      </div>`;
  }

  /* Masa Listem Modal */
  function openTrayModal() {
    async function poll() {
      if (!dialog?.open || $("yy-title")?.textContent !== "Masa listem") return;
      if (myOrders.length) {
        const statuses = () => JSON.stringify(myOrders.map(o => o.status));
        const before = statuses();
        await refreshMyOrders();
        if (statuses() !== before && dialog.open && $("yy-title")?.textContent === "Masa listem") {
          const box = content.querySelector(".order-box");
          if (box) { box.outerHTML = myOrdersMarkup(); bindOrderButtons(); }
          else renderTray();
        }
      }
      trayPollTimer = setTimeout(poll, 8000);
    }

    function bindOrderButtons() {
      content.querySelectorAll("[data-cancel-order]").forEach(b => b.onclick = async () => {
        const o = myOrders.find(x => x.id === b.dataset.cancelOrder);
        if (!o) return;
        b.disabled = true;
        try {
          const res = await api("/api/orders/" + o.id, { method: "DELETE", headers: { Authorization: "Bearer " + o.token } });
          o.status = res.status;
          saveMyOrders();
          toast("Sipariş iptal edildi");
        } catch (err) { toast(err.message); }
        renderTray();
      });
      content.querySelectorAll("[data-call]").forEach(b => b.onclick = async () => {
        const table = getTable();
        if (!table) return;
        b.disabled = true;
        try {
          await post(`/api/tables/${table}/call`, { type: b.dataset.call });
          toast(b.dataset.call === "hesap" ? "Hesap isteğin iletildi" : "Garson masana geliyor");
        } catch (err) { toast(err.message); b.disabled = false; }
      });
      const change = content.querySelector("#table-change");
      if (change) change.onclick = () => { setTable(null); renderTray(); content.querySelector("#table-select")?.focus(); };
      const select = content.querySelector("#table-select");
      if (select) select.onchange = () => { if (setTable(select.value)) renderTray(); };
    }

    function renderTray() {
      const savedFocus = dialog?.contains(document.activeElement)
        ? document.activeElement
        : null;
      const entries = Object.entries(tray).map(([idx, qty]) => ({ index: Number(idx), qty, p: products[Number(idx)] })).filter(x => x.p);
      const table = getTable();
      if (!entries.length) {
        showDialog("Masa listem", `
          <p>${myOrders.length ? "Bir şey daha istersen menüden ekleyip yeni sipariş gönderebilirsin." : "Masa listen boş. Menüde bir yemeğin yanındaki <strong>+</strong> ile başlayabilirsin."}</p>
          ${myOrdersMarkup()}
          ${callButtonsMarkup(table)}
          <a class="yy-btn yy-primary" href="./menu.html">Menüye git</a>
        `);
        bindOrderButtons();
        return;
      }
      const total = entries.reduce((sum, x) => sum + x.p.price * x.qty, 0);
      const perPerson = Number((total / splitPeople).toFixed(2));
      showDialog("Masa listem", `
        ${tableMarkup(table)}
        <div class="tray-list">
          ${entries.map(({ index, qty, p }) => `
            <div class="tray-row">
              <img src="${images[p.img] || ""}" alt="" width="48" height="48">
              <div>
                <strong>${p.name}</strong>
                ${p.available === false ? '<span class="stock-label">Tükendi</span>' : ""}
                <div class="tray-line-price">${fmtPlain(p.price)} × ${qty} = <strong>${fmtPlain(p.price * qty)}</strong></div>
              </div>
              <div class="tray-qty">
                <button type="button" data-tray-dec="${index}" aria-label="${p.name} azalt">−</button>
                <span>${qty}</span>
                <button type="button" ${p.available === false ? "disabled" : ""} data-tray-inc="${index}" aria-label="${p.name} artır">+</button>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="pref-box">
          <span class="pref-title">Masa tercihleri</span>
          <div class="pref-chips">
            ${prefOptions.map(opt => `<button class="pref-chip" type="button" data-pref="${opt}" aria-pressed="${trayPrefs.includes(opt)}">${opt}</button>`).join("")}
          </div>
        </div>
        <div class="tray-total" aria-live="polite"><span>Tahmini toplam</span><span>${fmtPlain(total)}</span></div>
        <div class="split-box">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="font-size:13px;font-weight:700">Hesabı böl</span>
            <div class="split-pills">
              ${[1, 2, 3, 4].map(n => `<button class="split-pill" type="button" data-split="${n}" aria-pressed="${splitPeople === n}">${n}</button>`).join("")}
            </div>
          </div>
          <span style="font-size:14px;font-weight:800">${splitPeople > 1 ? `Kişi başı ${fmtPlain(perPerson)}` : "Tek hesap"}</span>
        </div>
        <label class="order-note">
          <span class="pref-title">Mutfağa not</span>
          <input id="order-note" type="text" maxlength="200" placeholder="Örn. biri az pişmiş olsun" value="${esc(store.read("note", ""))}">
        </label>
        <button class="yy-btn yy-primary order-send" type="button" id="order-send" ${table ? "" : "disabled"}>
          ${table ? `Siparişi gönder · Masa ${table}` : "Önce masa numaranı seç"}
        </button>
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px">
          <button class="yy-btn" type="button" id="tray-copy">Listeyi kopyala</button>
          <button class="yy-btn" type="button" id="tray-clear">Listeyi temizle</button>
        </div>
        ${myOrdersMarkup()}
        ${callButtonsMarkup(table)}
        <p class="dialog-note tray-payment">Ödeme masada ya da kasada yapılır.</p>
      `);
      bindOrderButtons();
      const noteInput = content.querySelector("#order-note");
      noteInput.oninput = () => store.write("note", noteInput.value);
      content.querySelector("#order-send").onclick = async () => {
        const btn = content.querySelector("#order-send");
        const tableNo = getTable();
        if (!tableNo || orderOutbox) return;
        orderOutbox = true;
        btn.disabled = true;
        btn.textContent = "Gönderiliyor...";
        try {
          const res = await post("/api/orders", {
            table: tableNo,
            items: entries.map(({ index, qty }) => ({ id: index, qty })),
            prefs: trayPrefs,
            note: noteInput.value
          });
          myOrders.push({ id: res.id, token: res.token, no: res.no, created: res.created, status: res.status, items: res.items, total: res.total, table: res.table });
          saveMyOrders();
          tray = {}; trayPrefs = []; splitPeople = 1;
          store.write("prefs", []); store.write("note", "");
          saveTray();
          toast(`Siparişin mutfakta! (#${res.no})`);
        } catch (err) {
          toast(err.message);
          syncLivePrices();
        } finally {
          orderOutbox = false;
          renderTray();
        }
      };
      if (savedFocus) {
        const attribute = ["data-tray-inc", "data-tray-dec", "data-pref", "data-split", "id"].find(name => savedFocus.hasAttribute(name));
        if (attribute) {
          const value = CSS.escape(savedFocus.getAttribute(attribute));
          const target = content.querySelector(`[${attribute}="${value}"]:not(:disabled)`);
          (target || content.querySelector("[data-tray-dec]") || dialog.querySelector("header button"))?.focus();
        }
      }
      content.querySelectorAll("[data-tray-inc]").forEach(b => b.onclick = () => { updateTrayQty(Number(b.dataset.trayInc), 1); renderTray(); });
      content.querySelectorAll("[data-tray-dec]").forEach(b => b.onclick = () => { updateTrayQty(Number(b.dataset.trayDec), -1); renderTray(); });
      content.querySelectorAll("[data-split]").forEach(b => b.onclick = () => { splitPeople = Number(b.dataset.split); renderTray(); });
      content.querySelectorAll("[data-pref]").forEach(b => b.onclick = () => {
        const val = b.dataset.pref;
        trayPrefs = trayPrefs.includes(val) ? trayPrefs.filter(x => x !== val) : [...trayPrefs, val];
        store.write("prefs", trayPrefs);
        renderTray();
      });
      content.querySelector("#tray-clear").onclick = () => { tray = {}; trayPrefs = []; splitPeople = 1; store.write("prefs", []); saveTray(); renderTray(); toast("Masa listesi temizlendi"); };
      content.querySelector("#tray-copy").onclick = async () => {
        const lines = ["Yiyingari Masa Listesi:"].concat(entries.map(({ qty, p }) => `• ${qty}× ${p.name} (${fmtPlain(p.price * qty)})`));
        if (trayPrefs.length) lines.push("Tercihler: " + trayPrefs.join(", "));
        lines.push(`Toplam: ${fmtPlain(total)}` + (splitPeople > 1 ? ` (${splitPeople} kişi · kişi başı ${fmtPlain(perPerson)})` : ""));
        try { await navigator.clipboard.writeText(lines.join("\n")); toast("Sipariş listesi kopyalandı"); }
        catch { toast("Ekranı doğrudan ekibe gösterebilirsin"); }
      };
    }
    renderTray();
    clearTimeout(trayPollTimer);
    trayPollTimer = setTimeout(poll, 0);
  }
  let trayPollTimer;
  document.querySelectorAll("[data-open-tray]").forEach(b => b.addEventListener("click", openTrayModal));

  /* Mood-Based Ne Yesem? */
  const combos = [
    { mood: "Çıtır ve hızlı", title: "Klasik sahil ikilisi", items: [0, 12], note: "Sıcacık Sardalya Ekmek ve yanında mevsim salatası." },
    { mood: "Sokak lezzeti", title: "Çıtır deniz keyfi", items: [3, 4], note: "Kalamar Ekmek ve Midye Ekmek ile doyurucu sokak ikilisi." },
    { mood: "Izgara ziyafet", title: "Akşam masası ziyafeti", items: [10, 12], note: "Izgara bütün Çipura ve bol yeşillikli salata." },
    { mood: "Paylaşmalık", title: "Paylaşmalık masa", items: [5, 8, 12], note: "Sardalya Porsiyon, Kalamar Porsiyon ve Salata (2-3 kişilik)." }
  ];
  let activeComboIdx = 0;
  function openSuggestModal(forcedIdx) {
    activeComboIdx = typeof forcedIdx === "number" ? forcedIdx : (activeComboIdx + 1) % combos.length;
    const combo = combos[activeComboIdx];
    const total = combo.items.reduce((s, i) => s + products[i].price, 0);
    showDialog("Ne yesem?", `
      <div class="pref-chips" style="margin-bottom:14px">
        ${combos.map((c, idx) => `<button class="pref-chip" type="button" data-combo-idx="${idx}" aria-pressed="${idx === activeComboIdx}">${c.mood}</button>`).join("")}
      </div>
      <div style="padding:16px;border-radius:10px;background:var(--surface);border:1.5px solid var(--line-strong);margin-bottom:14px">
        <strong style="font-size:20px;display:block;margin-bottom:4px">${combo.title}</strong>
        <p style="margin:0 0 12px;font-size:14px;color:var(--muted)">${combo.note}</p>
        <div class="tray-list" style="margin-bottom:10px">
          ${combo.items.map(i => {
            const p = products[i];
            return `<div class="tray-row"><img src="${images[p.img]}" alt="${p.name}" width="48" height="48"><div><strong>${p.name}</strong><div style="font-size:13px;color:var(--muted)">${fmtPlain(p.price)}</div></div><span>✓</span></div>`;
          }).join("")}
        </div>
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:16px">
          <span>Kombo toplamı</span><span style="color:var(--accent)">${fmtPlain(total)}</span>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="yy-btn yy-primary" type="button" id="suggest-add" style="flex:1">Komboyu listeye ekle</button>
        <button class="yy-btn" type="button" id="suggest-next">Başka öner</button>
      </div>
    `);
    content.querySelectorAll("[data-combo-idx]").forEach(b => b.onclick = () => openSuggestModal(Number(b.dataset.comboIdx)));
    content.querySelector("#suggest-add").onclick = () => {
      combo.items.forEach(i => { tray[i] = (tray[i] || 0) + 1; });
      saveTray(); dialog.close(); toast(combo.title + " listene eklendi");
    };
    content.querySelector("#suggest-next").onclick = () => openSuggestModal();
  }
  document.querySelectorAll("[data-open-suggest]").forEach(b => b.addEventListener("click", () => openSuggestModal()));

  /* Enamel Prize Wheel SVG */
  const prizeList = [0, 1, 2, 3, 4, 12].map(i => products[i].name);
  const wheelColors = ["#ffffff", "#f4f4f2", "#eaeae6", "#dfe6ec", "#f4f4f2", "#ffffff"];
  function buildWheelSVG() {
    const cx = 150, cy = 150, r = 142;
    const slices = prizeList.map((label, i) => {
      const startDeg = i * 60 - 120, endDeg = startDeg + 60, midDeg = startDeg + 30;
      const rad = d => (d * Math.PI) / 180;
      const x1 = cx + r * Math.cos(rad(startDeg)), y1 = cy + r * Math.sin(rad(startDeg));
      const x2 = cx + r * Math.cos(rad(endDeg)), y2 = cy + r * Math.sin(rad(endDeg));
      return `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${wheelColors[i]}" stroke="#111315" stroke-width="1.2"/>
        <text x="${cx}" y="${cy}" transform="rotate(${midDeg} ${cx} ${cy}) translate(86 4)" text-anchor="middle" fill="#111315" font-size="13" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${label.replace(" Ekmek", "")}</text>`;
    }).join("");
    return `<svg viewBox="0 0 300 300" aria-hidden="true">${slices}<circle cx="150" cy="150" r="20" fill="#111315"/><circle cx="150" cy="150" r="6" fill="#ffffff"/></svg>`;
  }

  /* Resilient API Helper */
  const sameOriginApi = /^(localhost|127\.0\.0\.1)$/i.test(location.hostname) || location.hostname.endsWith(".onrender.com") || !apiOrigin;
  const apiBase = sameOriginApi ? "" : apiOrigin;

  async function api(path, options = {}) {
    if (location.protocol === "file:") throw new Error("Bu özellik için siteyi sunucu adresinden açmalısın.");
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), options.timeout || 14000);
    try {
      const res = await fetch(apiBase + path, { ...options, signal: controller.signal });
      const text = await res.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; }
      catch { throw new Error("Sunucu şu an uyanıyor. Lütfen birkaç saniye sonra tekrar dene."); }
      if (!res.ok) throw new Error(data.error || "İşlem tamamlanamadı.");
      return data;
    } catch (err) {
      if (err.name === "AbortError") throw new Error("Sunucu yanıt süresi doldu.");
      if (err instanceof TypeError) throw new Error("Sunucuya bağlanılamadı.");
      throw err;
    } finally { clearTimeout(tid); }
  }
  const post = (path, body) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  function imageData(source) {
    const w = source.videoWidth || source.naturalWidth, h = source.videoHeight || source.naturalHeight;
    const ratio = Math.min(1, 720 / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.76);
  }
  async function readPhoto(file) {
    if (!file || file.size > 15 * 1024 * 1024) throw new Error("En fazla 15 MB boyutunda bir fotoğraf seçin.");
    const url = URL.createObjectURL(file);
    try { const img = new Image(); img.src = url; await img.decode(); return imageData(img); }
    finally { URL.revokeObjectURL(url); }
  }

  /* "Ne yesem?" multiple-choice quiz */
  const quizQuestions = [
    { key: "people", q: "Kaç kişisiniz?", hint: "Masadaki kişi sayısını seç.", options: [
      { v: 1, e: "🙋", t: "1 kişi" }, { v: 2, e: "👫", t: "2 kişi" }, { v: 3, e: "👨‍👩‍👦", t: "3 kişi" },
      { v: 4, e: "👨‍👩‍👧‍👦", t: "4 kişi" }, { v: 5, e: "🎉", t: "5 kişi" }, { v: 6, e: "🎊", t: "6+ kişi" } ] },
    { key: "hunger", q: "Ne kadar açsınız?", hint: "Porsiyonları buna göre ayarlayalım.", options: [
      { v: "light", e: "🙂", t: "Biraz acıktık", s: "Hafif bir şey olsun" },
      { v: "normal", e: "😋", t: "Normal açız", s: "Güzelce doyalım" },
      { v: "big", e: "🐺", t: "Kurt gibi açız", s: "Masa dolsun!" } ] },
    { key: "style", q: "Nasıl yemek istersiniz?", hint: "Canınızın çektiği servis şeklini seç.", options: [
      { v: "ekmek", e: "🥖", t: "Ekmek arası", s: "Hızlı ve pratik" },
      { v: "porsiyon", e: "🍽️", t: "Tabakta porsiyon", s: "Paylaşmalık tava" },
      { v: "balik", e: "🔥", t: "Izgara balık", s: "Bütün çipura, levrek" },
      { v: "any", e: "🤷", t: "Fark etmez", s: "Siz seçin" } ] },
    { key: "taste", q: "Ne canınızı çekiyor?", hint: "Son soru!", options: [
      { v: "Balık", e: "🐟", t: "Balık", s: "Sardalya, hamsi, mezgit" },
      { v: "Yumuşakça", e: "🦑", t: "Kalamar & midye", s: "Deniz ürünleri" },
      { v: "all", e: "🌊", t: "Hepsi olur", s: "Karışık olsun" } ] }
  ];
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function buildQuizSuggestion(ans) {
    const n = ans.people, avail = i => products[i].available !== false;
    const pool = (cat, taste) => products.map((p, i) => i).filter(i => products[i].cat === cat && avail(i) && (taste === "all" || products[i].allergen === taste));
    let note = "";
    const cats = ans.style === "any" ? ["ekmek", "porsiyon", "balik"] : [ans.style];
    let lists = cats.map(c => shuffle(pool(c, ans.taste))).filter(l => l.length);
    if (!lists.length) {
      lists = [shuffle(pool("porsiyon", ans.taste))].filter(l => l.length);
      if (ans.style === "balik") note = "Izgarada kalamar ve midye yok; onun yerine tava porsiyon önerdik.";
    }
    if (!lists.length) lists = [shuffle(pool("ekmek", "all"))];
    const sharedStyle = ans.style !== "ekmek";
    let mains = ans.hunger === "light" && sharedStyle ? Math.ceil(n / 2) : n;
    const picks = {};
    const add = i => { picks[i] = (picks[i] || 0) + 1; };
    for (let k = 0; k < mains; k++) { const list = lists[k % lists.length]; add(list[Math.floor(k / lists.length) % list.length]); }
    if (ans.hunger === "big") {
      const extra = shuffle(pool("porsiyon", ans.taste).length ? pool("porsiyon", ans.taste) : pool("porsiyon", "all"));
      for (let k = 0; k < Math.ceil(n / 2); k++) if (extra.length) add(extra[k % extra.length]);
    }
    const salad = products.findIndex(p => p.cat === "salata");
    const salads = (n >= 2 || ans.hunger === "big" || ans.style === "balik") ? Math.max(1, Math.ceil(n / 3)) : 0;
    if (salad >= 0 && avail(salad) && salads) picks[salad] = salads;
    return { items: Object.entries(picks).map(([i, q]) => ({ i: Number(i), q })), note };
  }

  function openQuiz(step = 0, answers = {}) {
    if (step >= quizQuestions.length) return showQuizResult(answers);
    const Q = quizQuestions[step];
    showDialog("Ne yesem?", `
      <div class="quiz-progress" aria-hidden="true">${quizQuestions.map((_, k) => `<span class="${k <= step ? "on" : ""}"></span>`).join("")}</div>
      <p class="quiz-q">${Q.q}</p><p class="quiz-hint">${step + 1}/${quizQuestions.length} · ${Q.hint}</p>
      <div class="quiz-options" role="group" aria-label="${Q.q}">${Q.options.map((o, k) => `<button class="quiz-option" type="button" data-opt="${k}"><span class="quiz-emoji" aria-hidden="true">${o.e}</span>${o.t}${o.s ? `<small>${o.s}</small>` : ""}</button>`).join("")}</div>
      ${step > 0 ? `<button class="quiz-back" type="button">← Geri</button>` : ""}`);
    content.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => openQuiz(step + 1, { ...answers, [Q.key]: Q.options[Number(b.dataset.opt)].v }));
    const back = content.querySelector(".quiz-back");
    if (back) back.onclick = () => openQuiz(step - 1, answers);
    content.querySelector(".quiz-option")?.focus();
  }

  function showQuizResult(ans) {
    const { items, note } = buildQuizSuggestion(ans);
    const total = items.reduce((s, x) => s + products[x.i].price * x.q, 0);
    const label = key => quizQuestions.find(q => q.key === key).options.find(o => o.v === ans[key]).t;
    showDialog("Size önerimiz", `
      <p class="quiz-summary">${label("people")} · ${label("hunger")} · ${label("style")} · ${label("taste")}</p>
      ${note ? `<p class="quiz-summary">${note}</p>` : ""}
      <div class="quiz-list">${items.map(x => { const p = products[x.i]; return `<div class="quiz-item"><img src="${images[p.img]}" alt="" width="52" height="52"><div><strong>${x.q} × ${p.name}</strong><small>${p.desc}</small></div><b>${fmtPlain(p.price * x.q)}</b></div>`; }).join("")}</div>
      <div class="quiz-total"><span>Tahmini toplam</span><span>${fmtPlain(total)}</span></div>
      <div class="quiz-actions">
        <button class="yy-btn yy-primary" type="button" id="quiz-add">Masa listesine ekle</button>
        <button class="yy-btn" type="button" id="quiz-again">Başka öner</button>
        <button class="yy-btn" type="button" id="quiz-restart">Baştan başla</button>
      </div>`);
    content.querySelector("#quiz-add").onclick = () => {
      items.forEach(x => { tray[x.i] = (tray[x.i] || 0) + x.q; });
      saveTray(); dialog.close(); toast("Öneri masa listene eklendi · Menüde görebilirsin");
    };
    content.querySelector("#quiz-again").onclick = () => showQuizResult(ans);
    content.querySelector("#quiz-restart").onclick = () => openQuiz();
  }

  /* Full-screen prize wheel (#wheel-screen on the home page) */
  const wheelShort = { "Sardalya Ekmek": "Sardalya", "Hamsi Ekmek": "Hamsi", "Mezgit Ekmek": "Mezgit", "Kalamar Ekmek": "Kalamar", "Midye Ekmek": "Midye" };
  let wheelRotation = 0, wheelTimer = 0, wheelBuilt = false;
  function wheelEls() {
    const screen = $("wheel-screen");
    return { screen, disc: $("wheel-disc"), result: screen.querySelector(".wheel-result"), buttons: screen.querySelectorAll("[data-wheel-spin]"), label: screen.querySelector(".wheel-spin-label") };
  }
  function buildWheel() {
    const { screen, disc } = wheelEls();
    disc.innerHTML = prizeList.map((name, i) => {
      const p = products.find(x => x.name === name);
      const a = i * 60 * Math.PI / 180, r = 30;
      return `<div class="wheel-seg ${i % 2 ? "is-dark" : "is-light"}" data-seg="${i}" style="left:calc(50% + ${(r * Math.sin(a)).toFixed(2)}%);top:calc(50% - ${(r * Math.cos(a)).toFixed(2)}%)">
        <div class="wheel-seg-inner"><b>${wheelShort[name] || name}</b><img src="${images[p.img]}" alt="" width="96" height="96" loading="lazy" decoding="async"></div></div>`;
    }).join("");
    screen.querySelectorAll("[data-wheel-spin]").forEach(b => b.addEventListener("click", spinWheel));
    screen.querySelector("[data-wheel-close]").addEventListener("click", () => screen.close());
    screen.querySelector("[data-wheel-quiz]").addEventListener("click", () => { screen.close(); openQuiz(); });
    screen.addEventListener("close", () => { document.body.style.overflow = ""; });
    wheelBuilt = true;
  }
  function setWheelRotation(deg, animate) {
    const { disc } = wheelEls();
    const inners = disc.querySelectorAll(".wheel-seg-inner");
    const parts = [disc, ...inners];
    if (!animate) parts.forEach(el => { el.style.transition = "none"; });
    wheelRotation = deg;
    disc.style.transform = `rotate(${deg}deg)`;
    inners.forEach(el => { el.style.transform = `translate(-50%, -50%) rotate(${-deg}deg)`; });
    if (!animate) { void disc.offsetWidth; parts.forEach(el => { el.style.transition = ""; }); }
  }
  function syncWheelSaved() {
    const { screen, disc, result, buttons, label } = wheelEls();
    const saved = store.read("spin", null);
    const valid = saved && saved.time + day > Date.now() && prizeList.includes(saved.name);
    disc.querySelectorAll(".wheel-seg").forEach((s, i) => s.classList.toggle("is-won", !!valid && prizeList[i] === saved.name));
    buttons.forEach(b => { b.disabled = !!valid; });
    screen.classList.remove("is-spinning");
    if (!valid) { label.textContent = "Çarkı Çevir!"; result.textContent = ""; return null; }
    const leftMs = Math.max(0, saved.time + day - Date.now());
    const hrs = Math.floor(leftMs / 3600000), mins = Math.floor((leftMs % 3600000) / 60000);
    label.textContent = "Bugünkü hakkını kullandın";
    result.textContent = `Sonucun: ${saved.name} (${hrs} sa ${mins} dk sonra tekrar çevirebilirsin)`;
    return saved;
  }
  function openWheelScreen() {
    const { screen } = wheelEls();
    if (!wheelBuilt) buildWheel();
    clearTimeout(wheelTimer);
    const saved = syncWheelSaved();
    setWheelRotation(saved ? -prizeList.indexOf(saved.name) * 60 : 0, false);
    if (!screen.open) { screen.showModal(); document.body.style.overflow = "hidden"; }
  }
  function spinWheel() {
    if (syncWheelSaved()) return;
    const { screen, result, buttons, label } = wheelEls();
    const index = Math.floor(Math.random() * prizeList.length);
    store.write("spin", { time: Date.now(), name: prizeList[index] });
    const jitter = Math.random() * 40 - 20;
    const target = ((-index * 60 + jitter - wheelRotation) % 360 + 360) % 360;
    buttons.forEach(b => { b.disabled = true; });
    label.textContent = "Çark dönüyor…"; result.textContent = "";
    screen.classList.add("is-spinning");
    setWheelRotation(wheelRotation + 360 * 6 + target, true);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wheelTimer = setTimeout(() => {
      syncWheelSaved();
      result.textContent = `Tebrikler! Bugünün lezzeti: ${prizeList[index]}`;
    }, reduced ? 0 : 4700);
  }

  /* Actions: Wheel, Games, Fortune, Story */
  const actions = {
    review() {
      window.open("https://share.google/yVbU3lyeHQBbNm24P", "_blank", "noopener");
    },
    quiz() { openQuiz(); },
    wheel() {
      if ($("wheel-screen")) { openWheelScreen(); return; }
      if (document.body.classList.contains("page-menu")) { location.href = "./#cark"; return; }
      showDialog("Çark Çevir!", `
        <p style="margin-top:0;font-size:14px;color:var(--muted)">Ürün çarkını çevir, günün lezzetini keşfet. Bu tarayıcıda 24 saatte bir çevirebilirsin.</p>
        <div class="yy-wheel-wrap"><div class="yy-wheel-pointer" aria-hidden="true"></div><div class="yy-disk">${buildWheelSVG()}</div></div>
        <ul class="yy-prizes">${prizeList.map((n, i) => `<li>${i + 1}. ${n}</li>`).join("")}</ul>
        <button class="yy-btn yy-primary" type="button" id="yy-spin-btn" style="width:100%">Çarkı çevir</button>
        <p class="yy-status" role="status" style="text-align:center"></p>
      `);
      const disk = content.querySelector(".yy-disk"), status = content.querySelector("[role=status]"), btn = content.querySelector("#yy-spin-btn");
      let timer; cleanup = () => clearTimeout(timer);
      function syncSaved(animate) {
        const saved = store.read("spin", null);
        if (saved && saved.time + day > Date.now() && prizeList.includes(saved.name)) {
          const idx = prizeList.indexOf(saved.name);
          content.querySelectorAll(".yy-prizes li").forEach((li, i) => li.classList.toggle("won", i === idx));
          if (!animate && idx >= 0) { disk.style.transition = "none"; disk.style.transform = `rotate(${360 - idx * 60}deg)`; }
          const leftMs = Math.max(0, saved.time + day - Date.now());
          const hrs = Math.floor(leftMs / 3600000), mins = Math.floor((leftMs % 3600000) / 60000);
          status.className = "yy-status ok";
          status.textContent = `Sonucun: ${saved.name} (${hrs} sa ${mins} dk sonra tekrar çevirebilirsin)`;
          btn.disabled = true; btn.textContent = "Bugünkü hakkını kullandın";
          return true;
        }
        return false;
      }
      syncSaved(false);
      btn.onclick = () => {
        if (syncSaved(false)) return;
        const index = Math.floor(Math.random() * prizeList.length);
        store.write("spin", { time: Date.now(), name: prizeList[index] });
        btn.disabled = true; btn.textContent = "Çark dönüyor…";
        disk.style.transition = ""; disk.style.transform = `rotate(${2160 - index * 60}deg)`;
        timer = setTimeout(() => syncSaved(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3250);
      };
    },
    games(mode = "choose") {
      if (mode === "choose") {
        showDialog("Beklerken Oyna", `<p class="game-choice-intro">Bir oyun seç, siparişin hazırlanırken keyfine bak.</p><div class="game-choices"><button type="button" class="game-choice hasan-choice" id="choose-hasan"><span class="game-choice-art" aria-hidden="true"></span><strong>Balıkçı Hasan</strong><span>Oltanı bırak, balığı yakala.<br>Her balık +1 puan!</span><b>Oyna →</b></button><button type="button" class="game-choice memory-choice" id="choose-memory"><span class="memory-symbol" aria-hidden="true">◇ ◇<br>◇ ◇</span><strong>Deniz Eşleştirme</strong><span>Kartları aç, denizin<br>eşlerini bul.</span><b>Oyna →</b></button></div>`);
        content.querySelector('#choose-hasan').onclick = () => { dialog.close(); window.YiyingariHasan.open(); };
        content.querySelector('#choose-memory').onclick = () => actions.games("memory");
        return;
      }
      showDialog("Beklerken oyna", `
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <button class="yy-btn" type="button" id="yy-fishing" aria-pressed="true">Balık tutma</button>
          <button class="yy-btn" type="button" id="yy-memory" aria-pressed="false">Deniz eşleştirme</button>
        </div>
        <div id="yy-game"></div>
      `);
      const game = content.querySelector("#yy-game"), fishTab = content.querySelector("#yy-fishing"), memTab = content.querySelector("#yy-memory");
      let gc = () => {}; cleanup = () => gc();
      fishTab.onclick = () => {
        gc(); fishTab.setAttribute("aria-pressed", "true"); memTab.setAttribute("aria-pressed", "false");
        let best = store.read("fishBest", 0);
        game.innerHTML = `<div class="yy-game-bar"><span id="f-sc">Puan: 0</span><span id="f-bs">Rekor: ${best}</span></div><div class="yy-water" aria-hidden="true"><span class="yy-zone"></span><span class="yy-hook"></span><span class="yy-fish">🐟</span></div><button class="yy-btn yy-primary" type="button" id="pull-btn" style="width:100%">Oltayı çek</button><p class="yy-status" role="status" style="text-align:center"></p>`;
        const fish = game.querySelector(".yy-fish"), water = game.querySelector(".yy-water"), pullBtn = game.querySelector("#pull-btn"), scEl = game.querySelector("#f-sc"), bsEl = game.querySelector("#f-bs"), st = game.querySelector("[role=status]");
        let pos = 0, frame, score = 0, speed = 520, cool;
        const anim = t => { pos = (1 + Math.sin(t / speed)) / 2; fish.style.transform = `translateX(${pos * Math.max(0, water.clientWidth - fish.offsetWidth)}px) scaleX(${Math.cos(t / speed) >= 0 ? -1 : 1})`; frame = requestAnimationFrame(anim); };
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) frame = requestAnimationFrame(anim);
        pullBtn.onclick = () => {
          water.classList.add("pulling"); setTimeout(() => water.classList.remove("pulling"), 180);
          if (Math.abs(pos - 0.5) < 0.16) {
            score++; speed = Math.max(290, 520 - score * 16);
            if (score > best) { best = score; store.write("fishBest", best); bsEl.textContent = "Rekor: " + best; }
            st.className = "yy-status ok"; st.textContent = "Yakaladın";
          } else { score = 0; speed = 520; st.className = "yy-status err"; st.textContent = "Balık kaçtı, tekrar dene"; }
          scEl.textContent = "Puan: " + score; pullBtn.disabled = true; cool = setTimeout(() => { pullBtn.disabled = false; }, 450);
        };
        gc = () => { cancelAnimationFrame(frame); clearTimeout(cool); };
      };
      memTab.onclick = () => {
        gc(); fishTab.setAttribute("aria-pressed", "false"); memTab.setAttribute("aria-pressed", "true");
        function startMem() {
          gc();
          let bestM = store.read("memBest", null);
          game.innerHTML = `<div class="yy-game-bar"><span id="m-mv">Hamle: 0</span><span id="m-bs">${bestM ? "En iyi: " + bestM + " hamle" : "4 çifti bul"}</span></div><div class="yy-cards"></div><p class="yy-status" role="status" style="text-align:center"></p><button class="yy-btn yy-primary" type="button" id="m-rep" hidden style="width:100%;margin-top:8px">Tekrar oyna</button>`;
          const deck = ["Balık|🐟","Yengeç|🦀","Ahtapot|🐙","Karides|🦐","Balık|🐟","Yengeç|🦀","Ahtapot|🐙","Karides|🦐"];
          for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
          let first = null, locked = false, pairs = 0, moves = 0, timer;
          const mvEl = game.querySelector("#m-mv"), bsEl = game.querySelector("#m-bs"), st = game.querySelector("[role=status]"), rep = game.querySelector("#m-rep");
          rep.onclick = startMem; gc = () => clearTimeout(timer);
          deck.forEach((v, idx) => {
            const [name, icon] = v.split("|");
            const b = document.createElement("button"); b.type = "button"; b.className = "yy-btn";
            const hide = () => { b.textContent = "?"; b.setAttribute("aria-label", "Kapalı kart " + (idx + 1)); };
            hide();
            b.onclick = () => {
              if (locked || b.disabled || first?.b === b) return;
              b.textContent = icon; b.setAttribute("aria-label", name);
              if (!first) { first = { b, v, hide }; return; }
              moves++; mvEl.textContent = "Hamle: " + moves;
              if (first.v === v) {
                first.b.disabled = b.disabled = true; first.b.classList.add("matched"); b.classList.add("matched"); first = null; pairs++;
                if (pairs === 4) {
                  if (!bestM || moves < bestM) { bestM = moves; store.write("memBest", bestM); bsEl.textContent = "En iyi: " + bestM + " hamle"; }
                  st.className = "yy-status ok"; st.textContent = `Tüm çiftleri ${moves} hamlede buldun`; rep.hidden = false;
                } else st.textContent = `${pairs} / 4 çift bulundu`;
                return;
              }
              locked = true; timer = setTimeout(() => { first.hide(); hide(); first = null; locked = false; }, 620);
            };
            game.querySelector(".yy-cards").append(b);
          });
        }
        startMem();
      };
      fishTab.hidden = true;
      memTab.click();
    },
    fortune() {
      showDialog("Kılçık Falı", `
        <p class="game-choice-intro">Balığını bitir, tabaktaki kılçıkların fotoğrafını çek; Ege falcımız kılçıklarına baksın. Tamamen eğlence amaçlıdır.</p>
        <form class="fal-form">
          <label class="fal-drop"><input type="file" accept="image/*" required aria-label="Kılçık fotoğrafı">
            <svg viewBox="0 0 80 32" aria-hidden="true"><path d="M3 17C20-3 43-2 65 16 43 35 20 34 3 17Zm62-1L78 3 72 17l6 12-13-13"/><path d="M22 9v16M30 7v20M38 8v18M46 10v14"/></svg>
            <b>Kılçıkların fotoğrafını çek</b><small>ya da galeriden seç</small></label>
          <img hidden alt="Kılçık önizlemesi" width="720" height="720">
          <button class="yy-btn yy-primary" type="submit">Falıma bak</button>
          <p class="yy-status fal-result" role="status" style="white-space:pre-line"></p>
        </form>
      `);
      const form = content.querySelector("form"), fileInput = form.querySelector("input"), st = form.querySelector("[role=status]"), prev = form.querySelector("img");
      let cached = null;
      fileInput.onchange = async () => {
        if (!fileInput.files.length) return;
        try { cached = await readPhoto(fileInput.files[0]); prev.src = cached; prev.hidden = false; st.textContent = "Fotoğraf hazır"; }
        catch (e) { cached = null; st.className = "yy-status err"; st.textContent = e.message; }
      };
      form.onsubmit = async e => {
        e.preventDefault();
        const btn = form.querySelector("button"); btn.disabled = true; st.className = "yy-status fal-result"; st.textContent = "Falcı kılçıklarına bakıyor…";
        try {
          const data = cached || await readPhoto(fileInput.files[0]);
          let reading = "";
          try {
            const res = await api("/api/fortune", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: data }), timeout: 9000 });
            reading = res.reading || "";
          } catch {}
          if (!reading) {
            if (!window.yerelFal) throw new Error("Falcı şu an ulaşılamıyor, birazdan tekrar dene.");
            await new Promise(r => setTimeout(r, 900));
            const local = await window.yerelFal(data);
            if (!local.ok) { st.className = "yy-status fal-result err"; st.textContent = local.text; return; }
            reading = local.text;
          }
          st.className = "yy-status fal-result ok"; st.textContent = reading;
        } catch (err) { st.className = "yy-status fal-result err"; st.textContent = err.message; }
        finally { btn.disabled = false; }
      };
    },
    story() {
      showDialog("Hikâye paylaş", `
        <p style="margin-top:0;font-size:14px;color:var(--muted)">Kullanıcı adın ve fotoğrafın sitede 24 saat herkese açık görünür. Yayın öncesinde içerik kontrolünden geçer.</p>
        <form>
          <label>Kullanıcı adı<input name="name" required maxlength="24" autocomplete="nickname" placeholder="Örn. Ege"></label>
          <label>Fotoğraf seç<input type="file" accept="image/*" capture="environment"></label>
          <img hidden alt="Hikâye önizlemesi" width="720" height="720">
          <label style="display:flex;align-items:center;gap:10px;font-weight:600"><input type="checkbox" name="public" required> Hikâyemi herkese açık paylaş</label>
          <button class="yy-btn yy-primary" type="submit" disabled>Paylaş</button>
          <p class="yy-status" role="status"></p>
        </form>
      `);
      const form = content.querySelector("form"), fileInput = form.querySelector('[type="file"]'), img = form.querySelector("img"), submit = form.querySelector('[type="submit"]'), st = form.querySelector("[role=status]");
      let photo = null;
      fileInput.onchange = async () => {
        if (!fileInput.files.length) return;
        try { photo = await readPhoto(fileInput.files[0]); img.src = photo; img.hidden = false; submit.disabled = false; st.className = "yy-status ok"; st.textContent = "Fotoğraf hazır"; }
        catch { st.className = "yy-status err"; st.textContent = "Fotoğraf açılamadı"; }
      };
      form.onsubmit = async e => {
        e.preventDefault();
        const name = form.elements.namedItem("name").value.trim();
        if (!name || !photo) return;
        submit.disabled = true; st.className = "yy-status"; st.textContent = "Hikâye kontrol ediliyor…";
        try {
          const res = await post("/api/stories", { name, image: photo, public: form.elements.namedItem("public").checked });
          const entries = Object.entries(store.read("storyOwners", {})).filter(([, o]) => o.created + day > Date.now());
          store.write("storyOwners", { ...Object.fromEntries(entries), [res.id]: { token: res.token, created: Date.now() } });
          if (dialog.open) dialog.close();
          refreshStories(); toast(res.pending ? "Hikâyen alındı, onaylanınca yayınlanacak" : "Hikâyen paylaşıldı");
        } catch (err) { st.className = "yy-status err"; st.textContent = err.message; }
        finally { submit.disabled = false; }
      };
    }
  };

  document.addEventListener("click", e => {
    const yyBtn = e.target.closest("[data-yy]");
    if (yyBtn && actions[yyBtn.dataset.yy]) actions[yyBtn.dataset.yy]();
  });

  /* Policy Modals */
  document.addEventListener("click", async e => {
    const btn = e.target.closest("[data-policy]");
    if (!btn) return;
    const tpl = document.querySelector("#yy-" + btn.dataset.policy);
    if (!tpl) return;
    showDialog(btn.textContent, '<div class="yy-policy"></div>');
    const panel = content.querySelector(".yy-policy");
    panel.append(tpl.content.cloneNode(true));
    const details = panel.querySelector("[data-business]");
    if (details) details.textContent = "Yiyingari Balık Ekmek";
  });

  /* Stories Rail */
  const houseStories = [
    { id: "house-sardalya", name: "Sardalya taze", localSrc: "./assets/urun-5.webp", caption: "Sıcacık sardalya porsiyon, bol limon ve yeşillik." },
    { id: "house-hamsi", name: "Hamsi ekmek", localSrc: "./assets/urun-4.webp", caption: "Altın rengi çıtır hamsi ekmek." },
    { id: "house-midye", name: "Midye tava", localSrc: "./assets/urun-1.webp", caption: "Çıtır midye ekmek, akşam tezgâhının gözdesi." }
  ];
  let liveStories = [];
  let storiesDisabled = /^(localhost|127\.0\.0\.1)$/i.test(location.hostname) || location.protocol === "file:";

  async function refreshStories() {
    const row = document.querySelector(".yy-stories");
    if (!row) return;
    if (!storiesDisabled) {
      try {
        const res = await api("/api/stories");
        liveStories = Array.isArray(res.stories) ? res.stories : [];
      } catch { storiesDisabled = true; }
    }
    const visible = [...liveStories.filter(s => s.created + day > Date.now()), ...houseStories];
    row.innerHTML = `<button class="yy-story" type="button" data-yy="story"><span class="yy-avatar" aria-hidden="true"><span class="yy-avatar-inner">+</span></span>Hikâye paylaş</button>`;
    visible.forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "yy-story";
      const av = document.createElement("span"); av.className = "yy-avatar";
      const inn = document.createElement("span"); inn.className = "yy-avatar-inner";
      const im = new Image(); im.alt = ""; im.loading = "lazy";
      im.src = s.localSrc || (apiBase + "/api/stories/" + s.id);
      inn.append(im); av.append(inn); b.append(av, s.name);
      b.onclick = () => {
        showDialog(s.name, `<img alt="${s.name}" width="720" height="720"><p style="margin:12px 0 0;color:var(--muted);font-size:14px">${s.caption || "Hikâye 24 saat herkese açık görünür."}</p>`);
        content.querySelector("img").src = im.src;
      };
      row.append(b);
    });
  }

  /* Live Price & Stock Sync from Server */
  async function syncLivePrices() {
    if (location.protocol === "file:") return;
    try {
      const res = await fetch(window.YIYINGARI_STATIC_HOST ? "./snapshot/prices.json" : apiBase + "/api/prices", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data.items)) return;
      let changed = false;
      data.items.forEach(row => {
        const p = products[row.id];
        if (!p) return;
        if (typeof row.price === "number" && row.price !== p.price) { p.price = row.price; changed = true; }
        const avail = row.available !== false;
        if (p.available !== avail) { p.available = avail; changed = true; }
      });
      if (changed) saveTray();
    } catch { /* Keep built-in defaults */ }
  }

  /* Overlay Header Scroll State */
  const overlayHeader = document.querySelector(".site-header--overlay");
  if (overlayHeader) {
    const syncHeader = () => overlayHeader.classList.toggle("is-scrolled", window.scrollY > 40);
    window.addEventListener("scroll", syncHeader, { passive: true });
    syncHeader();
  }

  /* Init */
  document.querySelectorAll("[data-mini-wheel]").forEach(el => { el.innerHTML = buildWheelSVG(); });
  saveTray();
  syncLivePrices();
  refreshStories();
  if (location.hash === "#cark" && $("wheel-screen")) { history.replaceState(null, "", location.pathname + location.search); openWheelScreen(); }
})();
