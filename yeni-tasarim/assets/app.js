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
    { name: "Sardalya Ekmek", price: 170, cat: "ekmek", img: "sardalya-ekmek", desc: "Izgara sardalya, taze soğan, yeşillik, limon", allergen: "Balık" },
    { name: "Hamsi Ekmek", price: 170, cat: "ekmek", img: "hamsi-ekmek", desc: "Hamsi tava, yeşillik, taze soğan, limon", allergen: "Balık" },
    { name: "Mezgit Ekmek", price: 240, cat: "ekmek", img: "mezgit-ekmek", desc: "Mezgit fileto, yeşillik, limon", allergen: "Balık" },
    { name: "Kalamar Ekmek", price: 260, cat: "ekmek", img: "kalamar-ekmek", desc: "Kalamar tava, tarator sosu, yeşillik", allergen: "Yumuşakça" },
    { name: "Midye Ekmek", price: 200, cat: "ekmek", img: "midye-ekmek", desc: "Midye tava, tarator sosu, ekmek", allergen: "Yumuşakça" },
    { name: "Sardalya Porsiyon", price: 320, cat: "porsiyon", img: "sardalya-porsiyon", desc: "ızgara sardalya, soğan, roka, limon", allergen: "Balık" },
    { name: "Hamsi Porsiyon", price: 320, cat: "porsiyon", desc: "Hamsi tava, roka, soğan, limon", allergen: "Balık" },
    { name: "Mezgit Porsiyon", price: 420, cat: "porsiyon", img: "mezgit-porsiyon", desc: "mezgit tava, roka, kırmızı soğan, limon", allergen: "Balık" },
    { name: "Kalamar Porsiyon", price: 500, cat: "porsiyon", img: "kalamar-porsiyon", desc: "kalamar tava, tarator sosu, roka, limon", allergen: "Yumuşakça" },
    { name: "Midye Porsiyon", price: 340, cat: "porsiyon", img: "midye-porsiyon", desc: "midye tava, tarator sosu, yeşillik, limon", allergen: "Yumuşakça" },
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
      b.closest("button")?.setAttribute("aria-label", count > 0 ? "Masa listem, " + count + " ürün" : "Masa listem");
    });
    const bar = $("tray-float");
    if (bar) {
      $("tray-float-text").textContent = count + " ürün";
      const price = fmtPlain(total);
      $("tray-float-total").textContent = price;
      bar.setAttribute("aria-label", "Masa listem, " + count + " ürün, toplam " + price);
      bar.classList.toggle("show", count > 0);
      document.body.classList.toggle("has-tray", count > 0);
    }
    const heroPrice = $("hero-sandwich-price");
    if (heroPrice) {
      const prices = products.filter(p => p.cat === "ekmek" && p.available !== false).map(p => p.price);
      heroPrice.parentElement.hidden = prices.length === 0;
      if (prices.length) heroPrice.textContent = fmtPlain(Math.min(...prices));
    }
    if ($("counter-list")) renderCounterIndex();
    if ($("menu-groups")) renderMenuPage();
    if ($("detail")?.open) syncDetailAddBtn();
  }

  function addToTray(index) {
    if (!products[index] || products[index].available === false) return;
    tray[index] = (tray[index] || 0) + 1;
    saveTray();
    toast(products[index].name + " masa listene eklendi");
  }

  function updateTrayQty(index, delta) {
    if (delta > 0 && products[index]?.available === false) return;
    const next = (tray[index] || 0) + delta;
    if (next <= 0) delete tray[index];
    else tray[index] = next;
    saveTray();
  }

  function actionControlMarkup(p, index) {
    if (p.available === false) return `<span class="stock-label">Tükendi</span>`;
    const qty = tray[index] || 0;
    if (qty > 0) {
      return `<div class="card-stepper" role="group" aria-label="${p.name} adedi">
        <button type="button" data-dec="${index}" aria-label="${p.name} azalt">−</button>
        <span>${qty}</span>
        <button type="button" data-add="${index}" aria-label="${p.name} artır">+</button>
      </div>`;
    }
    return `<button class="add-btn" type="button" data-add="${index}" aria-label="${p.name} masa listesine ekle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`;
  }

  /* HOME: Signature Interactive Enamel Counter Index + Sticky Plate Preview */
  let homeTab = "featured";
  let previewIdx = 0;
  const featuredIndices = [0, 1, 3, 5, 10];
  const homeTabList = [
    { id: "featured", label: "Öne çıkanlar" },
    ...categories.map(category => category.id === "balik" ? { ...category, label: "Izgara" } : category)
  ];

  function updatePlatePreview(index) {
    const stage = $("plate-stage");
    if (!stage || !products[index]) return;
    previewIdx = index;
    const p = products[index];
    const imgEl = $("plate-img");
    const photo = images[p.img];
    $("plate-photo").hidden = !photo;
    if (photo) {
      imgEl.src = photo;
      imgEl.alt = p.name;
    }
    $("plate-name").textContent = p.name;
    $("plate-price").textContent = fmtPlain(p.price);
    $("plate-note").textContent = p.desc;
    $("plate-detail-btn").dataset.item = String(index);
    const add = $("plate-add-btn");
    add.dataset.add = String(index);
    add.disabled = p.available === false;
    add.textContent = add.disabled ? "Tükendi" : "Masa listesine ekle";
    document.querySelectorAll(".counter-row").forEach(r => r.classList.toggle("is-preview", Number(r.dataset.rowIdx) === index));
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
          <button class="row-trigger" type="button" aria-haspopup="dialog" data-item="${i}">
            <span class="row-title">${p.name}</span>
            <span class="row-desc">${p.desc}</span>
          </button>
          <span class="row-price">${fmt(p.price)}</span>
          ${actionControlMarkup(p, i)}
        </li>
      `;
    }).join("");
    updatePlatePreview(previewIdx);
  }

  if ($("home-tabs")) {
    $("home-tabs").addEventListener("click", e => {
      const b = e.target.closest("[data-home-tab]");
      if (!b) return;
      homeTab = b.dataset.homeTab;
      $("home-tabs").querySelectorAll("button").forEach(tab => tab.setAttribute("aria-pressed", String(tab === b)));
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
  const requestedCategory = new URLSearchParams(location.search).get("cat");
  let menuCat = categories.some(c => c.id === requestedCategory) ? requestedCategory : "all";
  let menuQuery = "";
  let menuSort = "default";

  function renderMenuFilters() {
    const el = $("menu-filters");
    if (!el) return;
    if (!el.children.length) {
      el.innerHTML = [{ id: "all", label: "Tümü" }, ...categories].map(c =>
        `<button class="home-tab" type="button" data-menu-cat="${c.id}">${c.label}</button>`
      ).join("");
    }
    el.querySelectorAll("button").forEach(tab => {
      tab.setAttribute("aria-pressed", String(tab.dataset.menuCat === menuCat));
    });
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
        <section class="menu-section" aria-labelledby="cat-${c.id}">
          <h2 id="cat-${c.id}">${c.label}</h2>
          <ul class="menu-list">
            ${items.map(({ p, i }) => `
              <li class="menu-entry${tray[i] > 0 ? " in-tray" : ""}">
                <button class="row-trigger" type="button" aria-haspopup="dialog" data-item="${i}">
                  <span class="row-title">${p.name}</span>
                  <span class="row-desc">${p.desc}</span>
                </button>
                <strong class="row-price">${fmt(p.price)}</strong>
                ${actionControlMarkup(p, i)}
              </li>
            `).join("")}
          </ul>
        </section>
      `;
    }).join("");

    if ($("menu-count")) $("menu-count").textContent = shown + " ürün";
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
    if ($("menu-search")) { $("menu-search").value = ""; $("menu-search").focus(); }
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
    btn.textContent = qty > 0 ? `Listeye ekle (${qty} adet listede)` : "Masa listesine ekle";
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
    const photo = images[p.img];
    $("detail-media").hidden = !photo;
    $("detail-img").alt = photo ? p.name : "";
    if (photo) $("detail-img").src = photo;
    else $("detail-img").removeAttribute("src");

    const known = [p.allergen, p.cat === "ekmek" ? "Ekmek (glüten içerebilir)" : ""].filter(Boolean);
    $("detail-allergens").textContent = [...known, "Diğer alerjenler için ekibe danış."].join(" · ");
    const pairIdx = p.cat === "salata" ? 10 : 12;
    const pair = products[pairIdx];
    const more = $("detail-more");
    const pairBox = $("detail-pairing");
    more.open = false;
    more.hidden = pair.available === false;
    if (!more.hidden) {
      pairBox.innerHTML = `
        <span>${pair.name} · ${fmtPlain(pair.price)}</span>
        <button class="yy-btn" type="button">Listeye ekle</button>
      `;
      pairBox.querySelector("button").onclick = () => addToTray(pairIdx);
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
    const url = new URL("./menu.html?cat=" + p.cat, location.href).href;
    if (navigator.share) {
      try { await navigator.share({ title: p.name + " · Yiyingari", text, url }); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast("Paylaşım mesajı kopyalandı"); }
    catch { toast(text); }
  });
  $("close-detail")?.addEventListener("click", () => $("detail").close());
  $("detail")?.addEventListener("click", closeOnBackdrop);
  $("detail")?.addEventListener("close", () => {
    document.body.style.overflow = "";
    const trigger = document.contains(lastTrigger) ? lastTrigger
      : document.querySelector(`[data-item="${currentDetailIndex}"]`);
    trigger?.focus({ preventScroll: true });
  });

  /* Delegated Global Clicks for Cards, Add, Dec, Detail */
  document.addEventListener("click", e => {
    const quantityButton = e.target.closest("[data-add], [data-dec]");
    if (quantityButton) {
      const key = document.activeElement === quantityButton;
      const container = quantityButton.closest(".counter-list, .menu-list")?.className;
      const decrease = quantityButton.hasAttribute("data-dec");
      const index = Number(decrease ? quantityButton.dataset.dec : quantityButton.dataset.add);
      if (decrease) updateTrayQty(index, -1);
      else addToTray(index);
      if (key && container && !document.contains(quantityButton)) {
        const group = document.querySelector(`.${container} [data-item="${index}"]`)?.parentElement;
        (group?.querySelector(decrease ? "[data-dec], [data-add]" : "[data-add]") ||
          group?.querySelector("[data-item]"))?.focus({ preventScroll: true });
      }
      return;
    }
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
      dialog.scrollTop = 0;
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }
  }
  function closeOnBackdrop(event) {
    const box = event.currentTarget;
    if (event.target !== box) return;
    const { top, right, bottom, left } = box.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) box.close();
  }
  dialog?.addEventListener("click", closeOnBackdrop);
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

  /* Menü önerileri */
  const combos = [
    { label: "Ekmek arası", items: [0, 12] },
    { label: "Kalamar ve midye", items: [3, 4] },
    { label: "Izgara", items: [10, 12] },
    { label: "Paylaşmalık", items: [5, 8, 12] }
  ];

  function openSuggestModal(index = 0) {
    const combo = combos[index];
    const available = combo.items.every(i => products[i].available !== false);
    const total = combo.items.reduce((sum, i) => sum + products[i].price, 0);
    showDialog("Ne yesem?", `
      <div class="pref-chips suggest-tabs">
        ${combos.map(({ label }, idx) => `<button class="pref-chip" type="button" data-combo-idx="${idx}" aria-pressed="${idx === index}">${label}</button>`).join("")}
      </div>
      <ul class="suggest-list">
        ${combo.items.map(i => `
          <li><span>${products[i].name}</span>
          <span>${products[i].available === false ? "Tükendi" : fmtPlain(products[i].price)}</span></li>
        `).join("")}
      </ul>
      ${available ? `<div class="tray-total"><span>Toplam</span><span>${fmtPlain(total)}</span></div>` : ""}
      <button class="yy-btn yy-primary" type="button" id="suggest-add" ${available ? "" : "disabled"}>Masa listesine ekle</button>
    `);
    content.querySelectorAll("[data-combo-idx]").forEach(button => {
      button.onclick = () => {
        const selected = Number(button.dataset.comboIdx);
        openSuggestModal(selected);
        content.querySelector(`[data-combo-idx="${selected}"]`)?.focus();
      };
    });
    content.querySelector("#suggest-add").onclick = () => {
      if (combo.items.some(i => products[i].available === false)) return;
      combo.items.forEach(i => { tray[i] = (tray[i] || 0) + 1; });
      saveTray();
      dialog.close();
      toast("Öneri masa listene eklendi");
    };
  }
  document.querySelectorAll("[data-open-suggest]").forEach(b => b.addEventListener("click", () => openSuggestModal()));

  /* Enamel Prize Wheel SVG */
  const prizeList = [0, 1, 2, 3, 4, 12].map(i => products[i].name);
  const wheelColors = ["#f2dfc5", "#d6e6e4", "#f2f0e6", "#c9dce0", "#f4e3ce", "#e1e9e3"];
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
    const tid = setTimeout(() => controller.abort(), 14000);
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
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return imageData(img);
    } catch {
      throw new Error("Fotoğraf açılamadı. Başka bir fotoğraf seç.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function bindPhotoForm(form, submitPhoto) {
    const input = form.querySelector('input[type="file"]');
    const preview = form.querySelector("img");
    const filename = form.querySelector(".file-name");
    const button = form.querySelector('[type="submit"]');
    const status = form.querySelector('[role="status"]');
    let photo = null;
    let selection = 0;

    const report = (message, state = "") => {
      status.classList.remove("ok", "err");
      if (state) status.classList.add(state);
      status.textContent = message;
    };

    input.onchange = async () => {
      const current = ++selection;
      const file = input.files[0];
      photo = null;
      preview.hidden = true;
      preview.removeAttribute("src");
      filename.textContent = "";
      button.disabled = true;
      report("");
      if (!file) return;
      try {
        const data = await readPhoto(file);
        if (current !== selection) return;
        photo = data;
        filename.textContent = file.name;
        preview.src = photo;
        preview.hidden = false;
        button.disabled = false;
      } catch (error) {
        if (current === selection) report(error.message || "Fotoğraf açılamadı.", "err");
      }
    };

    form.onsubmit = async event => {
      event.preventDefault();
      if (!photo || button.disabled) return;
      button.disabled = input.disabled = true;
      try {
        await submitPhoto(photo, report);
      } catch (error) {
        report(error.message || "İşlem tamamlanamadı.", "err");
      } finally {
        input.disabled = false;
        button.disabled = !photo;
      }
    };
  }

  /* Bekleme araçları */
  const actions = {
    wheel() {
      showDialog("Ödül çarkı", `
        <p class="dialog-note">24 saatte bir çevirebilirsin. Sonucu ekibe göster.</p>
        <div class="yy-wheel-wrap"><div class="yy-wheel-pointer" aria-hidden="true"></div><div class="yy-disk">${buildWheelSVG()}</div></div>
        <button class="yy-btn yy-primary" type="button" id="yy-spin-btn" style="width:100%">Çarkı çevir</button>
        <p class="yy-status" role="status" style="text-align:center"></p>
        <details class="wheel-prize-details"><summary>Ödüller</summary><ul class="yy-prizes">${prizeList.map(n => `<li>${n}</li>`).join("")}</ul></details>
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
    games() {
      showDialog("Mini oyunlar", `
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <button class="yy-btn" type="button" id="yy-fishing" aria-pressed="true">Balık tutma</button>
          <button class="yy-btn" type="button" id="yy-memory" aria-pressed="false">Eşleştirme</button>
        </div>
        <div id="yy-game"></div>
      `);
      const game = content.querySelector("#yy-game"), fishTab = content.querySelector("#yy-fishing"), memTab = content.querySelector("#yy-memory");
      let gc = () => {}; cleanup = () => gc();
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      fishTab.onclick = () => {
        gc(); fishTab.setAttribute("aria-pressed", "true"); memTab.setAttribute("aria-pressed", "false");
        let best = store.read("fishBest", 0);
        game.innerHTML = `<div class="yy-game-bar"><span id="f-sc">Puan: 0</span><span id="f-bs">Rekor: ${best}</span></div><div class="yy-water" aria-hidden="true"><span class="yy-zone"></span><span class="yy-hook"></span><span class="yy-fish">🐟</span></div><button class="yy-btn yy-primary" type="button" id="pull-btn" style="width:100%">Oltayı çek</button><p class="yy-status" role="status" style="text-align:center"></p>`;
        const fish = game.querySelector(".yy-fish"), water = game.querySelector(".yy-water"), pullBtn = game.querySelector("#pull-btn"), scEl = game.querySelector("#f-sc"), bsEl = game.querySelector("#f-bs"), st = game.querySelector("[role=status]");
        let pos = 0, frame, stepTimer, score = 0, speed = 520, cool;
        function placeFish(direction = 1) {
          const distance = Math.max(0, water.clientWidth - fish.offsetWidth);
          fish.style.transform = `translateX(${pos * distance}px) scaleX(${direction})`;
        }
        if (reducedMotion) {
          const positions = [0, .25, .5, .75, 1, .75, .5, .25];
          let step = 0;
          stepTimer = setInterval(() => {
            step = (step + 1) % positions.length;
            pos = positions[step];
            placeFish(step < 5 ? -1 : 1);
          }, 700);
        } else {
          function animate(time) {
            pos = (1 + Math.sin(time / speed)) / 2;
            placeFish(Math.cos(time / speed) >= 0 ? -1 : 1);
            frame = requestAnimationFrame(animate);
          }
          frame = requestAnimationFrame(animate);
        }
        pullBtn.onclick = () => {
          water.classList.add("pulling"); setTimeout(() => water.classList.remove("pulling"), 180);
          if (Math.abs(pos - 0.5) < 0.16) {
            score++; speed = Math.max(290, 520 - score * 16);
            if (score > best) { best = score; store.write("fishBest", best); bsEl.textContent = "Rekor: " + best; }
            st.className = "yy-status ok"; st.textContent = "Yakaladın";
          } else { score = 0; speed = 520; st.className = "yy-status err"; st.textContent = "Balık kaçtı, tekrar dene"; }
          scEl.textContent = "Puan: " + score; pullBtn.disabled = true; cool = setTimeout(() => { pullBtn.disabled = false; }, 450);
        };
        gc = () => { cancelAnimationFrame(frame); clearInterval(stepTimer); clearTimeout(cool); };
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
      (reducedMotion ? memTab : fishTab).click();
    },
    fortune() {
      showDialog("Kılçık falı", `
        <form>
          <div class="file-control">
            <input class="visually-hidden" id="fortune-photo" aria-describedby="fortune-filename" type="file" accept="image/*" required>
            <label class="yy-btn" for="fortune-photo">Kılçık fotoğrafı seç</label>
            <span class="file-name" id="fortune-filename" aria-live="polite"></span>
          </div>
          <img hidden alt="Kılçık önizlemesi" width="720" height="720">
          <button class="yy-btn yy-primary" type="submit" disabled>Falımı aç</button>
          <p class="yy-status fortune-reading" role="status"></p>
        </form>
      `);
      bindPhotoForm(content.querySelector("form"), async (image, report) => {
        report("Fal hazırlanıyor…");
        const data = await post("/api/fortune", { image });
        report(data.reading || "Yorum alınamadı.", data.reading ? "ok" : "err");
      });
    },
    story() {
      showDialog("Fotoğraf paylaş", `
        <p class="dialog-note">Fotoğrafın ve adın 24 saat bu sayfada görünür. Yayından önce içerik kontrolü için OpenAI’a gönderilir.</p>
        <form>
          <label>Görünen ad<input name="name" required maxlength="24" autocomplete="nickname"></label>
          <div class="file-control">
            <input class="visually-hidden" id="story-photo" aria-describedby="story-filename" type="file" accept="image/*" required>
            <label class="yy-btn" for="story-photo">Fotoğraf seç</label>
            <span class="file-name" id="story-filename" aria-live="polite"></span>
          </div>
          <img hidden alt="Fotoğraf önizlemesi" width="720" height="720">
          <label class="check-label"><input type="checkbox" name="public" required> Fotoğrafımı herkese açık paylaş</label>
          <button class="yy-btn yy-primary" type="submit" disabled>Paylaş</button>
          <p class="yy-status" role="status"></p>
        </form>
      `);
      const form = content.querySelector("form");
      bindPhotoForm(form, async (image, report) => {
        const name = form.elements.namedItem("name").value.trim();
        if (!name) { report("Görünen adını yaz.", "err"); return; }
        report("Fotoğraf kontrol ediliyor…");
        const result = await post("/api/stories", { name, image, public: form.elements.namedItem("public").checked });
        const entries = Object.entries(store.read("storyOwners", {})).filter(([, item]) => item.created + day > Date.now());
        store.write("storyOwners", { ...Object.fromEntries(entries), [result.id]: { token: result.token, created: Date.now() } });
        if (form.isConnected && dialog.open) dialog.close();
        refreshStories();
        toast("Fotoğrafın paylaşıldı");
      });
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
  let liveStories = [];


  async function refreshStories() {
    const row = document.querySelector(".yy-stories");
    if (!row || location.protocol === "file:") return;
    try {
      const res = await api("/api/stories");
      liveStories = Array.isArray(res.stories) ? res.stories : [];
    } catch { /* Keep photos already loaded while the service is unavailable. */ }
    const visible = liveStories.filter(s => s.created + day > Date.now());
    row.replaceChildren();
    row.hidden = !visible.length;
    visible.forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "yy-story"; b.setAttribute("aria-haspopup", "dialog");
      const av = document.createElement("span"); av.className = "yy-avatar";
      const im = new Image(); im.alt = ""; im.loading = "lazy";
      im.src = apiBase + "/api/stories/" + encodeURIComponent(s.id);
      av.append(im); b.append(av, s.name);
      b.onclick = () => {
        showDialog(s.name, '<img alt="" width="720" height="720">');
        const photo = content.querySelector("img");
        photo.src = im.src;
        photo.alt = s.name + " adlı misafirin fotoğrafı";
      };
      row.append(b);
    });
  }

  /* Live Price & Stock Sync from Server */
  async function syncLivePrices() {
    if (location.protocol === "file:") return;
    try {
      const res = await fetch(apiBase + "/api/prices", { cache: "no-store" });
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

  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    tray = store.read("tray", {});
    trayPrefs = store.read("prefs", []);
    saveTray();
    if (dialog?.open && $("yy-title")?.textContent === "Masa listem") openTrayModal();
    syncLivePrices();
    refreshStories();
  });

  /* Başlangıç */
  saveTray();
  syncLivePrices();
  refreshStories();
})();
