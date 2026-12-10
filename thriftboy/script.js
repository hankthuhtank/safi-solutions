/* THRIFT BOY · Drop 001 storefront
   Plain JS, no build step, so the folder can move to its own domain as is.
   Bag and list signups are stored on the visitor's device (localStorage);
   swap in Shopify / Klaviyo (or similar) when the real store goes live. */
(() => {
  "use strict";

  /* ---------- Config ---------- */
  // Drop moment, in the visitor's local time. Change to the real launch.
  const DROP_AT = new Date(2026, 11, 31, 20, 0, 0);
  const FREE_SHIP_AT = 150;
  const SHIP_FLAT = 8;
  const BAG_KEY = "thriftboy.bag.v1";
  const LIST_KEY = "thriftboy.list.v1";
  const params = new URLSearchParams(location.search);
  let isLive = Date.now() >= DROP_AT.getTime() || params.has("live");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IMG = (n) => `assets/img/${n}.webp`;

  /* ---------- Catalog ---------- */
  const SIZE_ORDER = ["S", "M", "L", "XL", "XXL", "30", "32", "34", "36", "OS"];
  const CATS = [
    ["all", "All"], ["outerwear", "Outerwear"], ["tops", "Tops"], ["bottoms", "Bottoms"], ["headwear", "Headwear"],
  ];
  const KINDS = { oneoff: "1 of 1", run: "Numbered", house: "House" };

  const P = [
    {
      id: "varsity-98", no: "0001", name: "Varsity ’98", kind: "oneoff", cat: "outerwear", price: 240, img: "p-varsity",
      alt: "Faded red wool varsity jacket with cream leather sleeves and a chenille letter",
      era: "Late 90s", fabric: "Melton wool body, leather sleeves",
      blurb: "Faded red wool, cream leather sleeves and a chenille letter that’s seen some things. Every snap still closes. Somebody earned this, then gave it away.",
      find: "Pulled from a church rummage sale, folded under a stack of choir robes. There’s a name stitched inside the lining. We left it.",
      cond: [8, "Light pilling on the chenille. Leather sleeves are soft with no cracking. Cuffs and waistband re-ribbed by us."],
      stock: { L: 1 }, show: ["M", "L", "XL"],
      measure: { "Pit to pit": "25.5 in", Length: "27.5 in", Sleeve: "25 in" }, frames: [3],
    },
    {
      id: "tagged-trucker", no: "0002", name: "Tagged Trucker", kind: "oneoff", cat: "outerwear", price: 185, img: "p-trucker",
      alt: "Bleached denim trucker jacket covered in hand-painted black lettering",
      era: "90s jacket, reworked 2026", fabric: "13 oz cotton denim, bleached and hand-painted",
      blurb: "A 90s trucker we bleached out and covered in hand lettering, front to back. The paint is heat-set, so it won’t crack in the wash.",
      find: "Came out of a bin sold by the pound. It was plain, a little stiff and perfect. Then we got to it.",
      cond: [9, "Structurally clean. All buttons original. The paint is on purpose, splatter included."],
      stock: { M: 1 }, show: ["S", "M", "L"],
      measure: { "Pit to pit": "22.5 in", Length: "25 in", Sleeve: "24 in" }, frames: [],
    },
    {
      id: "lumber-yard-flannel", no: "0003", name: "Lumber Yard Flannel", kind: "run", made: 30, cat: "tops", price: 78, img: "p-flannel",
      alt: "Model in a red and black buffalo check flannel shirt",
      era: "Re-cut from deadstock, 2026", fabric: "Brushed cotton flannel, deadstock bolt",
      blurb: "Heavy buffalo check cut from a deadstock bolt. Boxy, a little longer in the back, sleeves made for rolling.",
      find: "We bought the whole bolt off a fabric store that was closing for good. Thirty shirts came out of it. That’s all there will ever be.",
      cond: [10, "New. Cut and sewn from vintage deadstock fabric."],
      stock: { S: 2, M: 0, L: 5, XL: 3, XXL: 1 },
      chart: { "Pit to pit": ["22", "23.5", "25", "26.5", "28"], Length: ["29", "30", "31", "32", "33"] }, frames: [],
    },
    {
      id: "washed-black-blank", no: "0004", name: "Washed Black Blank", kind: "house", cat: "tops", price: 48, img: "p-tee",
      alt: "Washed black heavyweight t-shirt on a wire hanger against a pale wall",
      era: "House blank", fabric: "7.5 oz heavyweight cotton, garment-dyed",
      blurb: "The tee every thrift store is out of. Heavyweight cotton, garment-dyed to that three-summers-old black. Boxy cut, tight collar.",
      find: "We kept coming home from the bins without a good blank tee, so we made one. It’s the only thing on the rack we’ll keep making.",
      cond: [10, "New. Pre-washed, so it won’t shrink on you."],
      stock: { S: 20, M: 20, L: 20, XL: 20, XXL: 12 },
      chart: { "Pit to pit": ["21.5", "23", "24.5", "26", "27.5"], Length: ["27", "28", "29", "30", "31"] }, frames: [],
    },
    {
      id: "basement-hoodie", no: "0005", name: "Basement Hoodie", kind: "house", cat: "tops", price: 110, img: "p-hoodie",
      alt: "Model in a washed black hooded sweatshirt against a dark wall",
      era: "House blank", fabric: "14 oz loopback fleece, garment-dyed",
      blurb: "Fourteen-ounce fleece, washed black, cut a little short at the waist so it sits right over wide pants. Double-layer hood. Nothing on the front, on purpose.",
      find: "Patterned off a 90s hoodie we wore until the cuffs gave out. Same shape, better fleece.",
      cond: [10, "New. Pre-washed and garment-dyed."],
      stock: { S: 14, M: 18, L: 18, XL: 12, XXL: 6 },
      chart: { "Pit to pit": ["23", "24.5", "26", "27.5", "29"], Length: ["26", "27", "28", "29", "30"] }, frames: [4],
    },
    {
      id: "carpenter-cargo", no: "0006", name: "Carpenter Cargo", kind: "run", made: 24, cat: "bottoms", price: 135, img: "p-cargo",
      alt: "Wide light-wash denim cargo jeans with paneled leg pockets",
      era: "Reworked from deadstock, 2026", fabric: "12 oz cotton denim",
      blurb: "Wide, low and stacked at the ankle. Reworked from deadstock carpenter denim with paneled cargo pockets and a hammer loop nobody uses.",
      find: "A pallet of deadstock carpenter jeans from a workwear supplier that shut down. Every pair re-cut and paneled by hand.",
      cond: [10, "New old stock, reworked. Light fading is from the original wash."],
      stock: { "30": 2, "32": 4, "34": 3, "36": 0 },
      chart: { Waist: ["30", "32", "34", "36"], Inseam: ["32", "32", "32", "32"], "Leg opening": ["11", "11.5", "12", "12.5"] }, frames: [],
    },
    {
      id: "glovebox-cap", no: "0007", name: "Glovebox Cap", kind: "run", made: 50, cat: "headwear", price: 42, img: "p-cap",
      alt: "Faded red six-panel cap hanging inside a vintage car",
      era: "Made 2026", fabric: "Washed cotton canvas, brass slide buckle",
      blurb: "Six-panel, unstructured and sun-faded red, like it rode on a dashboard for a decade. Brass slide buckle in the back.",
      find: "Cut from washed canvas and faded in the sun on purpose. No two fade quite the same.",
      cond: [10, "New. Sun-faded by hand, so color varies cap to cap."],
      stock: { OS: 23 },
      measure: { Size: "One size", Brim: "2.75 in", Back: "Adjustable strap" }, frames: [],
    },
    {
      id: "patchwork-cord", no: "0008", name: "Patchwork Cord", kind: "oneoff", cat: "outerwear", price: 210, img: "p-cord",
      alt: "Brown corduroy jacket patched with paisley bandana cloth",
      era: "Early 2000s jacket, reworked 2026", fabric: "Cotton corduroy, bandana patchwork",
      blurb: "Brown wide-wale corduroy, patched with cut-up bandanas at the elbows, chest and under the collar. Every patch stitched by hand.",
      find: "The elbows were gone when we found it. We fixed them with bandanas out of the same bin.",
      cond: [8, "Corduroy faded evenly. Patches cover the old wear. Zipper replaced."],
      stock: { L: 1 }, show: ["M", "L", "XL"],
      measure: { "Pit to pit": "24 in", Length: "26.5 in", Sleeve: "25 in" }, frames: [],
    },
    {
      id: "yard-coat", no: "0009", name: "Yard Coat", kind: "run", made: 40, cat: "outerwear", price: 165, img: "p-yard",
      alt: "Model in a tobacco brown duck canvas work coat",
      era: "Reworked 2026", fabric: "12 oz duck canvas, blanket lining",
      blurb: "Duck canvas work coat re-dyed tobacco brown, with a blanket lining that’s warmer than it looks. Breaks in like a baseball glove.",
      find: "A stack of beat-up work coats, stripped, re-dyed and rebuilt as one run of forty.",
      cond: [9, "Reworked. Each coat keeps its own wear at the cuffs."],
      stock: { M: 3, L: 6, XL: 2 },
      chart: { "Pit to pit": ["24", "25.5", "27"], Length: ["28", "29", "30"] }, frames: [],
    },
    {
      id: "grandpa-knit", no: "0010", name: "Grandpa Knit", kind: "oneoff", cat: "tops", price: 95, img: "p-knit",
      alt: "Model in a faded red and black patterned jacquard knit",
      era: "Mid 90s", fabric: "Acrylic and wool jacquard knit",
      blurb: "Loud mid-90s jacquard in faded red and black. The kind of pattern you find once and then start seeing everywhere.",
      find: "Estate sale, upstairs closet, hanging between a bowling shirt and a tuxedo. We didn’t take the tuxedo.",
      cond: [9, "No holes, no pulls. Slight fading at the shoulders from a sunny closet."],
      stock: { M: 1 }, show: ["S", "M", "L"],
      measure: { "Pit to pit": "22 in", Length: "27 in", Sleeve: "24 in" }, frames: [],
    },
    {
      id: "night-shift-puffer", no: "0011", name: "Night Shift Puffer", kind: "oneoff", cat: "outerwear", price: 150, img: "p-puffer",
      alt: "Matte black hooded puffer jacket on a wire hanger",
      era: "Early 2000s", fabric: "Nylon shell, synthetic fill",
      blurb: "Matte black puffer with a hood big enough to hide in. Chunky zipper, deep pockets, zero logos.",
      find: "Last rack, half-off day, ten minutes before close. Washed twice and re-lofted.",
      cond: [8, "Shell is clean with a light scuff at the left cuff. Fill re-lofted."],
      stock: { XL: 1 }, show: ["L", "XL", "XXL"],
      measure: { "Pit to pit": "27 in", Length: "29 in", Sleeve: "26 in" }, frames: [],
    },
    {
      id: "corner-store-leather", no: "0012", name: "Corner Store Leather", kind: "oneoff", cat: "outerwear", price: 260, img: "p-leather",
      alt: "Black and white portrait of a man in a black leather jacket with his arms crossed",
      era: "Late 90s", fabric: "Cowhide leather, quilted lining",
      blurb: "Black cowhide that someone else already broke in, which is the whole point. Clean collar, heavy zippers, quilted lining.",
      find: "It was hanging on the wall behind the register of a small-town thrift store. Took three visits to talk them into selling it.",
      cond: [8, "Soft creasing at the elbows. Lining re-stitched. Conditioned before it hit the rack."],
      stock: { L: 1 }, show: ["M", "L", "XL"],
      measure: { "Pit to pit": "24.5 in", Length: "26 in", Sleeve: "25.5 in" }, frames: [],
    },
  ];
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const sizesOf = (p) => Object.keys(p.stock).sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
  const shownSizes = (p) => {
    const s = new Set([...(p.show || []), ...sizesOf(p)]);
    return [...s].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
  };
  const left = (p) => Object.values(p.stock).reduce((a, b) => a + b, 0);
  const inStock = (p, s) => (p.stock[s] || 0) > 0;
  const money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
  const money2 = (n) => "$" + n.toFixed(2);

  /* Lookbook: one roll of 120, twelve frames */
  const FRAMES = [
    { img: "lb-01", pos: "38% 40%", alt: "Black and white photo of a skater riding a wall beside an old building", cap: "Wallride on the side of the old bank." },
    { img: "lb-02", pos: "50% 45%", alt: "Man in a cap and black jacket sitting on a graffiti-covered ledge at a skate park", cap: "Lunch break at the park." },
    { img: "lb-03", pos: "50% 30%", alt: "Man in a red and cream varsity jacket and cream cargo pants on a city sidewalk", cap: "The Varsity ’98, out of the choir robe pile and onto the street.", mark: "circle", note: "cover?" },
    { img: "lb-04", pos: "50% 35%", alt: "Black and white portrait of a man in a black hoodie leaning on a metal door", cap: "Basement Hoodie, basement door.", mark: "circle" },
    { img: "lb-05", pos: "50% 40%", alt: "Woman in a red and white windbreaker and cuffed jeans walking down stone steps", cap: "Stairs behind the flea market." },
    { img: "lb-06", pos: "62% 50%", alt: "Group of friends standing on a rooftop ledge against the sky", cap: "Roof. Nobody’s supposed to be up here.", mark: "x" },
    { img: "lb-07", pos: "50% 50%", alt: "Sneakers and a skateboard on worn pavement", cap: "Deck check." },
    { img: "lb-08", pos: "50% 45%", alt: "Man in a gray denim jacket leaning by a carved wooden door", cap: "Pink door, gray denim." },
    { img: "lb-09", pos: "50% 30%", alt: "Man in a two-tone jacket and patchwork pants against a weathered wall", cap: "Patchwork everything.", mark: "circle" },
    { img: "lb-10", pos: "50% 30%", alt: "Black and white photo of a young woman in a college hoodie on a busy street", cap: "College hoodie, not our college." },
    { img: "lb-11", pos: "50% 40%", alt: "Skater mid-ollie in front of a concrete wall", cap: "Ollie over the drain." },
    { img: "lb-12", pos: "50% 30%", alt: "Black and white photo of a man in a fur-hooded parka", cap: "Cold front." },
  ];
  FRAMES.forEach((f, i) => { f.n = i + 1; f.looks = P.filter((p) => p.frames.includes(f.n)).map((p) => p.id); });

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (n) => `<svg aria-hidden="true"><use href="assets/icons.svg#i-${n}"/></svg>`;
  const pad2 = (n) => String(n).padStart(2, "0");
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const transition = (fn) => {
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(fn);
    else fn();
  };

  // seeded random so marks look the same every visit
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* grease-pencil marks */
  function roughEllipse(seed) {
    const r = rng(seed * 97 + 13);
    const pts = [];
    const start = r() * Math.PI * 2;
    const turns = 1.12 + r() * 0.12;
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const t = start + (i / steps) * turns * Math.PI * 2;
      const wob = 1 + (r() - 0.5) * 0.05 + (i / steps) * 0.05;
      pts.push([50 + Math.cos(t) * 46 * wob, 50 + Math.sin(t) * 45 * wob]);
    }
    return "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L");
  }
  function roughX(seed) {
    const r = rng(seed * 31 + 7);
    const j = () => (r() - 0.5) * 6;
    return `M${14 + j()} ${12 + j()} L${86 + j()} ${88 + j()} M${86 + j()} ${14 + j()} L${15 + j()} ${86 + j()}`;
  }
  const markSvg = (d, cls) => `<svg class="frame__mark ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" pathLength="1"/></svg>`;

  /* decorative barcodes */
  function drawBarcode(el) {
    const str = el.dataset.barcode || "THRIFTBOY";
    const r = rng([...str].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 + 1);
    let x = 0, rects = "";
    for (let i = 0; i < 46; i++) {
      const w = 1 + Math.floor(r() * 3);
      if (i % 2 === 0) rects += `<rect x="${x}" y="0" width="${w}" height="${i < 2 || i > 43 ? 40 : 34}"/>`;
      x += w;
    }
    el.innerHTML = `<svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" width="100%" height="100%" fill="currentColor">${rects}</svg>`;
  }

  /* toast */
  let toastT;
  function toast(msg) {
    const t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("is-on"), 2600);
  }

  /* ---------- Bag state ---------- */
  let bag = load(BAG_KEY, []).filter((l) => byId[l.id] && byId[l.id].stock[l.size] !== undefined);
  const lineKey = (id, size) => `${id}|${size}`;
  const bagCount = () => bag.reduce((a, l) => a + l.qty, 0);
  const subtotal = () => bag.reduce((a, l) => a + byId[l.id].price * l.qty, 0);
  const isHeld = (id) => byId[id].kind === "oneoff" && bag.some((l) => l.id === id);
  const maxQty = (p, size) => (p.kind === "house" ? Math.min(10, p.stock[size]) : p.stock[size]);
  let lastAdded = null;

  function addToBag(id, size, fromEl) {
    const p = byId[id];
    if (!size || !inStock(p, size)) return false;
    const key = lineKey(id, size);
    const line = bag.find((l) => l.key === key);
    if (line) {
      if (p.kind === "oneoff") { toast("Already in your bag. There’s only one."); openBag(); return false; }
      if (line.qty >= maxQty(p, size)) { toast(`That’s every ${size} we’ve got.`); return false; }
      line.qty++;
    } else {
      bag.push({ key, id, size, qty: 1 });
    }
    lastAdded = key;
    save(BAG_KEY, bag);
    flyTag(fromEl, p);
    syncBag();
    syncHeld();
    return true;
  }
  function setQty(key, qty) {
    const line = bag.find((l) => l.key === key);
    if (!line) return;
    const p = byId[line.id];
    if (qty <= 0) bag = bag.filter((l) => l.key !== key);
    else line.qty = Math.min(qty, maxQty(p, line.size));
    save(BAG_KEY, bag);
    syncBag();
    syncHeld();
  }

  function flyTag(fromEl, p) {
    const count = $("[data-bag-count]");
    const bump = () => { count.classList.remove("is-bump"); void count.offsetWidth; count.classList.add("is-bump"); };
    if (!fromEl || reduceMotion || !fromEl.getBoundingClientRect) { bump(); return; }
    const a = fromEl.getBoundingClientRect();
    const b = count.getBoundingClientRect();
    const t = document.createElement("div");
    t.className = "flytag";
    t.textContent = money(p.price);
    document.body.append(t);
    const sx = a.left + a.width / 2 - 30, sy = a.top + a.height / 2 - 43;
    const dx = b.left + b.width / 2 - 30, dy = b.top + b.height / 2 - 43;
    const anim = t.animate([
      { transform: `translate(${sx}px, ${sy}px) rotate(8deg) scale(1)`, opacity: 1 },
      { transform: `translate(${(sx + dx) / 2}px, ${Math.min(sy, dy) - 120}px) rotate(-200deg) scale(.8)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) rotate(-360deg) scale(.25)`, opacity: 0.2 },
    ], { duration: 760, easing: "cubic-bezier(.5,0,.3,1)" });
    anim.onfinish = () => { t.remove(); bump(); };
  }

  /* ---------- Rack ---------- */
  const state = { cat: "all", sizes: new Set(), kinds: new Set(), sort: "tag" };
  const picked = new Map(); // product id -> size chosen on card
  P.forEach((p) => { const s = sizesOf(p).filter((z) => inStock(p, z)); if (s.length === 1) picked.set(p.id, s[0]); });

  function matches(p, ignoreCat = false) {
    if (!ignoreCat && state.cat !== "all" && p.cat !== state.cat) return false;
    if (state.kinds.size && !state.kinds.has(p.kind)) return false;
    if (state.sizes.size && ![...state.sizes].some((s) => inStock(p, s))) return false;
    return true;
  }
  function visible() {
    const list = P.filter((p) => matches(p));
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    return list;
  }

  function sizeButtons(p, chosen, cls = "") {
    return shownSizes(p).map((s) => {
      const ok = inStock(p, s);
      const on = chosen === s;
      return `<button type="button" class="size ${cls}" role="radio" aria-checked="${on}" data-size="${s}" ${ok ? "" : "disabled"} aria-label="Size ${s}${ok ? "" : ", gone"}">${s}</button>`;
    }).join("");
  }

  function cardHtml(p, i) {
    const kindBadge = p.kind === "oneoff" ? "1 of 1" : p.kind === "run" ? `${p.made} made` : "House";
    const tagSize = p.kind === "oneoff" ? `Sz ${sizesOf(p)[0]} · 1/1` : p.kind === "run" ? `${left(p)}/${p.made} left` : "S to XXL";
    return `
<article class="find" data-id="${p.id}" data-kind="${p.kind}" style="view-transition-name: f-${p.id}">
  <div class="find__hang">
    <svg class="find__hook" aria-hidden="true"><use href="assets/icons.svg#i-coat-hanger"/></svg>
    <a class="find__photo" href="#/find/${p.id}" aria-label="View ${esc(p.name)}">
      <img src="${IMG(p.img)}" alt="${esc(p.alt)}" width="1120" height="1400" loading="${i < 3 ? "eager" : "lazy"}" decoding="async">
      <span class="find__badge find__badge--${p.kind}">${kindBadge}</span>
      <span class="find__hold" aria-hidden="true"><b>On hold<small>In your bag</small></b></span>
    </a>
    <span class="tagbarb" aria-hidden="true"></span>
    <div class="tag" aria-hidden="true">
      <span class="tag__no">No. ${p.no}</span>
      <span class="tag__price">${money(p.price)}</span>
      <span class="tag__size">${tagSize}</span>
    </div>
  </div>
  <div class="find__body">
    <div class="find__top">
      <h3 class="find__name"><a href="#/find/${p.id}">${esc(p.name)}</a></h3>
      <span class="find__price">${money(p.price)}</span>
    </div>
    <p class="find__meta">${esc(p.fabric)} · ${esc(p.era)}</p>
    <div class="find__row">
      <div class="sizes" role="radiogroup" aria-label="Size for ${esc(p.name)}">${sizeButtons(p, picked.get(p.id))}</div>
      <button class="btn find__add" type="button" data-add></button>
    </div>
  </div>
</article>`;
  }

  function syncCard(card) {
    const p = byId[card.dataset.id];
    const btn = $("[data-add]", card);
    const held = isHeld(p.id);
    card.classList.toggle("is-held", held);
    btn.classList.toggle("is-held", held);
    if (held) btn.innerHTML = `In your bag ${icon("arrow-up-right")}`;
    else if (!picked.get(p.id)) btn.textContent = "Pick a size";
    else btn.innerHTML = `Add to bag ${icon("plus")}`;
    $$(".size", card).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === picked.get(p.id))));
  }
  function syncHeld() {
    $$(".find").forEach(syncCard);
    if (pvId) renderPvBuy();
  }

  function renderRack() {
    const list = visible();
    const rack = $("[data-rack]");
    rack.innerHTML = list.map(cardHtml).join("");
    $$(".find", rack).forEach(syncCard);
    $("[data-empty]").hidden = list.length > 0;
    $("[data-count]").textContent = `Showing ${list.length} of ${P.length} finds`;
  }

  function renderFilters() {
    $("[data-cats]").innerHTML = CATS.map(([k, label]) => {
      const n = P.filter((p) => (k === "all" || p.cat === k) && matches(p, true)).length;
      return `<button type="button" class="cat" data-cat="${k}" aria-pressed="${state.cat === k}">${label}<sup>${pad2(n)}</sup></button>`;
    }).join("");
    const sizes = SIZE_ORDER.filter((s) => P.some((p) => s in p.stock));
    $("[data-sizes]").innerHTML = sizes.map((s) => {
      const any = P.some((p) => inStock(p, s));
      return `<button type="button" class="divider" data-filter-size="${s}" aria-pressed="${state.sizes.has(s)}" aria-label="Size ${s}" ${any ? "" : "disabled"}><span>${s}</span></button>`;
    }).join("");
    $$("[data-kind-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(state.kinds.has(b.dataset.kindToggle))));
  }

  function refresh() {
    transition(() => { renderFilters(); renderRack(); });
  }

  function initRack() {
    // kind toggles replace the single "1 of 1 only" button with three
    const more = $(".filters__more");
    const one = $("[data-oneoff]", more);
    const group = document.createElement("div");
    group.className = "kinds";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Type");
    group.style.cssText = "display:flex;flex-wrap:wrap;gap:10px 18px";
    group.innerHTML = Object.entries(KINDS).map(([k, label]) =>
      `<button class="onlyone" type="button" aria-pressed="false" data-kind-toggle="${k}"><span class="onlyone__box" aria-hidden="true"></span>${label}</button>`).join("");
    one.replaceWith(group);

    const stats = $("[data-stats]");
    stats.innerHTML = [
      ["One of ones", P.filter((p) => p.kind === "oneoff").length],
      ["Numbered reworks", P.filter((p) => p.kind === "run").length],
      ["House blanks", P.filter((p) => p.kind === "house").length],
    ].map(([t, n]) => `<div><dt>${t}</dt><dd>${pad2(n)}</dd></div>`).join("");

    renderFilters();
    renderRack();

    $("[data-filters]").addEventListener("click", (e) => {
      const cat = e.target.closest("[data-cat]");
      const size = e.target.closest("[data-filter-size]");
      const kind = e.target.closest("[data-kind-toggle]");
      if (cat) { state.cat = cat.dataset.cat; refresh(); }
      if (size) { const s = size.dataset.filterSize; state.sizes.has(s) ? state.sizes.delete(s) : state.sizes.add(s); refresh(); }
      if (kind) { const k = kind.dataset.kindToggle; state.kinds.has(k) ? state.kinds.delete(k) : state.kinds.add(k); refresh(); }
    });
    $("[data-sort]").addEventListener("change", (e) => { state.sort = e.target.value; refresh(); });
    $("[data-clear]").addEventListener("click", () => { state.cat = "all"; state.sizes.clear(); state.kinds.clear(); refresh(); });

    $("[data-rack]").addEventListener("click", (e) => {
      const card = e.target.closest(".find");
      if (!card) return;
      const p = byId[card.dataset.id];
      const sz = e.target.closest(".size");
      if (sz && !sz.disabled) { picked.set(p.id, sz.dataset.size); syncCard(card); return; }
      const add = e.target.closest("[data-add]");
      if (!add) return;
      if (isHeld(p.id)) { openBag(); return; }
      const size = picked.get(p.id);
      if (!size) {
        toast("Pick a size first.");
        const row = $(".sizes", card);
        row.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
        $(".size:not([disabled])", row)?.focus();
        return;
      }
      if (addToBag(p.id, size, $(".tag", card))) setTimeout(openBag, reduceMotion ? 0 : 620);
    });

    // footer quick filters
    $$("[data-quickfilter]").forEach((b) => b.addEventListener("click", () => {
      state.cat = "all"; state.sizes.clear(); state.kinds = new Set([b.dataset.quickfilter]);
      renderFilters(); renderRack();
      $("#shop").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }));
  }

  /* ---------- Overlay plumbing (focus, scroll lock, Esc) ---------- */
  const stack = [];
  function pushLayer(el, onClose) {
    stack.push({ el, onClose, prev: document.activeElement });
    document.body.classList.add("is-locked");
  }
  function popLayer(el) {
    const i = stack.findIndex((l) => l.el === el);
    if (i < 0) return;
    const [layer] = stack.splice(i, 1);
    if (!stack.length) document.body.classList.remove("is-locked");
    if (layer.prev && layer.prev.focus && document.contains(layer.prev)) layer.prev.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (e) => {
    const top = stack[stack.length - 1];
    if (!top) return;
    if (e.key === "Escape") { e.preventDefault(); top.onClose(); return; }
    if (e.key === "Tab") {
      const f = $$('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])', top.el).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Bag drawer (receipt) ---------- */
  const bagEl = $("[data-bag]");
  function openBag() {
    if (!bagEl.hidden) return;
    renderBag();
    bagEl.hidden = false;
    $("[data-receipt-date]").textContent = stamp();
    requestAnimationFrame(() => bagEl.classList.add("is-open"));
    pushLayer(bagEl, closeBag);
    setTimeout(() => $(".bag__close", bagEl).focus({ preventScroll: true }), 60);
  }
  function closeBag() {
    if (bagEl.hidden) return;
    bagEl.classList.remove("is-open");
    $(".receipt", bagEl).classList.remove("is-paid");
    popLayer(bagEl);
    setTimeout(() => { bagEl.hidden = true; }, reduceMotion ? 0 : 480);
  }
  function stamp() {
    const d = new Date();
    return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${String(d.getFullYear()).slice(2)}  ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function renderBag() {
    const list = $("[data-bag-items]");
    list.innerHTML = bag.map((l) => {
      const p = byId[l.id];
      const one = p.kind === "oneoff";
      const max = maxQty(p, l.size);
      return `
<li class="line" data-key="${l.key}" ${l.key === lastAdded ? "" : 'style="animation:none"'}>
  <img src="${IMG(p.img)}" alt="" width="54" height="66" loading="lazy">
  <span class="line__name">${esc(p.name)}</span>
  <span class="line__price">${money2(p.price * l.qty)}</span>
  <span class="line__sub">No. ${p.no} · Size ${l.size}${one ? " · 1 of 1" : ""}</span>
  <span class="line__ctrl">
    ${one ? `<span class="qty qty--one">Only one</span>` : `<span class="qty" role="group" aria-label="Quantity for ${esc(p.name)}">
      <button type="button" data-q="-1" aria-label="One fewer">${icon("minus")}</button>
      <output aria-live="polite">${l.qty}</output>
      <button type="button" data-q="1" aria-label="One more" ${l.qty >= max ? "disabled" : ""}>${icon("plus")}</button></span>`}
    <button type="button" class="void" data-void>Void</button>
  </span>
</li>`;
    }).join("");
    lastAdded = null;

    const empty = bag.length === 0;
    $("[data-bag-empty]").hidden = !empty;
    $("[data-bag-sum]").hidden = empty;
    const sub = subtotal();
    const ship = sub >= FREE_SHIP_AT || sub === 0 ? 0 : SHIP_FLAT;
    $("[data-sub]").textContent = money2(sub);
    $("[data-shipcost]").textContent = ship ? money2(ship) : "Free";
    $("[data-total]").textContent = money2(sub + ship);
    const gap = FREE_SHIP_AT - sub;
    $("[data-ship-msg]").textContent = gap > 0 ? `${money2(gap)} away from free shipping` : "Free shipping unlocked";
    $("[data-ship-bar]").style.width = Math.min(100, (sub / FREE_SHIP_AT) * 100) + "%";
    renderCheckout();
  }
  function renderCheckout() {
    const btn = $("[data-checkout]");
    const note = $("[data-checkout-note]");
    if (isLive) {
      btn.removeAttribute("aria-disabled");
      btn.innerHTML = `Check out ${icon("arrow-right")}`;
      note.innerHTML = "";
    } else {
      btn.setAttribute("aria-disabled", "true");
      btn.textContent = "Checkout opens 12.31";
      note.innerHTML = `Your bag is saved on this device.<br><a class="textlink" href="#list" data-close-bag>Get the drop alert</a>`;
    }
  }
  function syncBag() {
    const n = bagCount();
    $("[data-bag-count]").textContent = n;
    $("[data-bag-count]").classList.toggle("is-empty", n === 0);
    $("[data-open-bag]").setAttribute("aria-label", `Open bag, ${n} item${n === 1 ? "" : "s"}`);
    if (!bagEl.hidden) renderBag();
  }

  function initBag() {
    $$("[data-open-bag]").forEach((b) => b.addEventListener("click", openBag));
    bagEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-bag]")) { closeBag(); return; }
      const line = e.target.closest(".line");
      if (line) {
        const l = bag.find((x) => x.key === line.dataset.key);
        const q = e.target.closest("[data-q]");
        if (q && l) setQty(l.key, l.qty + Number(q.dataset.q));
        if (e.target.closest("[data-void]")) {
          line.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(30px)" }], { duration: reduceMotion ? 0 : 220 }).onfinish = () => setQty(line.dataset.key, 0);
        }
        return;
      }
      if (e.target.closest("[data-checkout]")) {
        if (!isLive) { toast(`Doors open 12.31. Bag’s saved till then.`); return; }
        const r = $(".receipt", bagEl);
        r.classList.add("is-paid");
        $("[data-checkout-note]").innerHTML = "<b>Preview build.</b> No card was charged and nothing ships.<br>Real checkout plugs in here.";
      }
    });
    syncBag();
  }

  /* ---------- Product view ---------- */
  const pv = $("[data-pv]");
  let pvId = null, pvSize = null, pvScroll = 0, pvPushed = false;

  function pvOpen(id, fromCard) {
    const p = byId[id];
    if (!p) return;
    const firstOpen = pv.hidden;
    const swap = () => {
      pvId = id;
      pvSize = picked.get(id) || null;
      renderPv();
      if (firstOpen) {
        pvScroll = scrollY;
        pv.hidden = false;
        pushLayer(pv, pvClose);
      }
      pv.scrollTop = 0;
    };
    const img = fromCard && $(".find__photo img", fromCard);
    if (img && document.startViewTransition && !reduceMotion && firstOpen) {
      img.style.viewTransitionName = "pv-photo";
      fromCard.style.viewTransitionName = "none";
      const vt = document.startViewTransition(() => {
        img.style.viewTransitionName = "";
        swap();
        $("[data-pv-img]").style.viewTransitionName = "pv-photo";
      });
      vt.finished.finally(() => { $("[data-pv-img]").style.viewTransitionName = ""; fromCard.style.viewTransitionName = `f-${id}`; });
    } else swap();
    setTimeout(() => $(".pv__back", pv).focus({ preventScroll: true }), 80);
  }
  function pvClose() {
    if (pv.hidden) return;
    if (pvPushed && location.hash.startsWith("#/find/")) { history.back(); return; }
    hidePv();
    if (location.hash.startsWith("#/find/")) history.replaceState(null, "", location.pathname + location.search);
  }
  function hidePv() {
    if (pv.hidden) return;
    const card = $(`.find[data-id="${pvId}"]`);
    pv.hidden = true;
    pvId = null;
    pvPushed = false;
    popLayer(pv);
    window.scrollTo(0, pvScroll);
    if (card) $(".find__photo", card).focus({ preventScroll: true });
  }

  function renderPv() {
    const p = byId[pvId];
    const i = P.indexOf(p);
    $("[data-pv-count]").textContent = `Tag No. ${p.no} · ${i + 1} of ${P.length}`;
    const img = $("[data-pv-img]");
    img.src = IMG(p.img);
    img.alt = p.alt;
    $("[data-pv-name]").textContent = p.name;
    $("[data-pv-kind]").textContent = p.kind === "oneoff" ? "One of one · Thrifted" + (p.era.includes("reworked") ? " and reworked" : "") : p.kind === "run" ? `Numbered rework · ${p.made} made` : "House blank";
    $("[data-pv-meta]").textContent = `${p.fabric} · ${p.era}`;
    $("[data-pv-price]").textContent = money(p.price);
    $("[data-pv-blurb]").textContent = p.blurb;
    const st = $("[data-pv-stamp]");
    st.className = `pv__stamp pv__stamp--${p.kind}`;
    st.innerHTML = p.kind === "oneoff" ? "1 of 1<small>No two the same</small>" : p.kind === "run" ? `${left(p)} left<small>of ${p.made} made</small>` : "House<small>Always on the rack</small>";
    $("[data-pv-sizenote]").textContent = p.kind === "oneoff" ? "(it only comes in one)" : shownSizes(p).some((s) => !inStock(p, s)) ? "(crossed out means gone)" : "";
    $("[data-pv-stock]").innerHTML = p.kind === "oneoff" ? "<b>Only one.</b> Once it’s gone, it’s gone." : p.kind === "run" ? `<b>${left(p)} of ${p.made} left</b> across all sizes. No restocks.` : "<b>House blank.</b> In stock in every size.";

    const sizes = shownSizes(p);
    let table;
    if (p.chart) {
      const cols = sizesOf(p);
      table = `<table><thead><tr><th>Inches</th>${cols.map((c) => `<td><b>${c}</b></td>`).join("")}</tr></thead><tbody>${Object.entries(p.chart).map(([k, v]) => `<tr><th>${k}</th>${v.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    } else {
      table = `<table><tbody>${Object.entries(p.measure).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>`;
    }
    const tally = Array.from({ length: 10 }, (_, k) => `<i class="${k < p.cond[0] ? "on" : ""}"></i>`).join("");
    const care = p.kind === "house"
      ? "Cold wash inside out, hang dry. It’s garment-dyed, so it keeps fading in the best way."
      : "Cold wash inside out, hang dry. It’s lasted this long, help it out.";
    $("[data-pv-details]").innerHTML = `
      <details open><summary>The find</summary><div class="d__body"><p>${esc(p.find)}</p></div></details>
      <details><summary>Condition ${p.cond[0]}/10</summary><div class="d__body"><div class="tally" aria-hidden="true">${tally}</div><p>${esc(p.cond[1])}</p></div></details>
      <details><summary>Measurements</summary><div class="d__body">${table}${p.kind === "oneoff" ? "<p style=\"margin-top:10px;font-size:14px\">Measured flat, by hand. Size on the tag is a suggestion; vintage fits how it fits.</p>" : ""}</div></details>
      <details><summary>Care, shipping, returns</summary><div class="d__body"><p>${care}</p><p style="margin-top:8px">Ships in 2 to 4 days. One of ones are final sale. Numbered and house pieces can come back unworn within 14 days.</p></div></details>`;
    const seen = $("[data-pv-seen]");
    if (p.frames.length) {
      seen.hidden = false;
      seen.textContent = `Seen in Roll 01, frame ${pad2(p.frames[0])}`;
      seen.dataset.frame = p.frames[0];
    } else seen.hidden = true;

    $("[data-pv-sizes]").innerHTML = sizeButtons(p, pvSize);
    renderPvBuy();
    void sizes;
  }
  function renderPvBuy() {
    const p = byId[pvId];
    const btn = $("[data-pv-add]");
    $$("[data-pv-sizes] .size").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.size === pvSize)));
    if (isHeld(p.id)) { btn.innerHTML = `In your bag · View bag ${icon("arrow-up-right")}`; btn.className = "btn btn--cream pv__add"; btn.style.borderColor = "var(--ink)"; return; }
    btn.className = "btn btn--red pv__add"; btn.style.borderColor = "";
    btn.innerHTML = pvSize ? `Add ${p.kind === "oneoff" ? "it" : "size " + pvSize} to bag · ${money(p.price)} ${icon("plus")}` : "Pick a size";
  }

  function initPv() {
    pv.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-pv]")) { pvClose(); return; }
      const step = e.target.closest("[data-pv-step]");
      if (step) {
        const i = (P.findIndex((p) => p.id === pvId) + Number(step.dataset.pvStep) + P.length) % P.length;
        const go = () => { history.replaceState(null, "", `#/find/${P[i].id}`); pvId = P[i].id; pvSize = picked.get(pvId) || null; renderPv(); pv.scrollTop = 0; };
        transition(go);
        return;
      }
      const sz = e.target.closest("[data-pv-sizes] .size");
      if (sz && !sz.disabled) { pvSize = sz.dataset.size; picked.set(pvId, pvSize); renderPvBuy(); const card = $(`.find[data-id="${pvId}"]`); if (card) syncCard(card); return; }
      if (e.target.closest("[data-pv-add]")) {
        if (isHeld(pvId)) { openBag(); return; }
        if (!pvSize) { toast("Pick a size first."); $("[data-pv-sizes] .size:not([disabled])")?.focus(); return; }
        if (addToBag(pvId, pvSize, e.target.closest("[data-pv-add]"))) setTimeout(openBag, reduceMotion ? 0 : 620);
        return;
      }
      const seen = e.target.closest("[data-pv-seen]");
      if (seen) { e.preventDefault(); openFrame(Number(seen.dataset.frame) - 1); }
    });

    // the loupe
    const fig = $("[data-loupe]");
    const lens = $("[data-lens]");
    const img = $("[data-pv-img]");
    const Z = 2.6;
    fig.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = img.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { fig.classList.remove("is-looking"); return; }
      fig.classList.add("is-looking");
      const L = lens.offsetWidth;
      lens.style.left = `${x - L / 2}px`;
      lens.style.top = `${y - L / 2}px`;
      lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      lens.style.backgroundPosition = `${-(x * Z - L / 2 + 6)}px ${-(y * Z - L / 2 + 6)}px`;
    });
    fig.addEventListener("pointerleave", () => fig.classList.remove("is-looking"));

    // open from cards (keep the hash so a find can be shared)
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#/find/"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const id = a.getAttribute("href").slice(7);
      if (lbEl && !lbEl.hidden) closeLb();
      history.pushState({ find: id }, "", `#/find/${id}`);
      pvPushed = true;
      pvOpen(id, a.closest(".find"));
    });
    addEventListener("popstate", route);
    addEventListener("hashchange", route);
    route();
  }
  function route() {
    const m = location.hash.match(/^#\/find\/([\w-]+)/);
    if (m && byId[m[1]]) { if (pvId !== m[1]) pvOpen(m[1]); }
    else if (!pv.hidden) hidePv();
  }

  /* ---------- Lookbook ---------- */
  const lbEl = $("[data-lb]");
  let lbIndex = 0;
  function initLook() {
    const wrap = $("[data-sheet]");
    const strips = [0, 1, 2].map((s) => FRAMES.slice(s * 4, s * 4 + 4));
    wrap.innerHTML = strips.map((row, s) => `
      <div class="strip" data-edge2="ROLL 01 ◂   THRIFT BOY   ◂ SAFETY FILM   ◂ STRIP ${s + 1} OF 3   ◂ SAFETY FILM   ◂ 120">
        ${row.map((f) => `
        <button type="button" class="frame ${f.mark === "x" ? "is-out" : ""}" data-frame="${f.n - 1}" aria-label="Open frame ${f.n}: ${esc(f.alt)}">
          <img src="${IMG(f.img)}" alt="" loading="lazy" decoding="async" style="object-position:${f.pos}">
          <span class="frame__no" aria-hidden="true"><b>${f.n} ▸</b> SAFETY FILM 120 · THRIFT BOY</span>
          ${f.mark === "circle" ? markSvg(roughEllipse(f.n), "frame__mark--pre") : f.mark === "x" ? markSvg(roughX(f.n), "frame__mark--pre") : markSvg(roughEllipse(f.n + 40), "frame__mark--hover")}
          ${f.note ? `<span class="frame__note" aria-hidden="true">${f.note}</span>` : ""}
        </button>`).join("")}
      </div>`).join("");
    wrap.addEventListener("click", (e) => {
      const f = e.target.closest("[data-frame]");
      if (f) openFrame(Number(f.dataset.frame));
    });
    lbEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-lb]") || e.target === lbEl) { closeLb(); return; }
      const st = e.target.closest("[data-lb-step]");
      if (st) showFrame(lbIndex + Number(st.dataset.lbStep));
    });
    document.addEventListener("keydown", (e) => {
      if (lbEl.hidden) return;
      if (e.key === "ArrowRight") showFrame(lbIndex + 1);
      if (e.key === "ArrowLeft") showFrame(lbIndex - 1);
    });
    let sx = null;
    lbEl.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lbEl.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showFrame(lbIndex + (dx < 0 ? 1 : -1)); sx = null; });
  }
  function showFrame(i) {
    lbIndex = (i + FRAMES.length) % FRAMES.length;
    const f = FRAMES[lbIndex];
    const img = $("[data-lb-img]");
    img.src = IMG(f.img);
    img.alt = f.alt;
    $("[data-lb-no]").textContent = `Frame ${pad2(f.n)}`;
    $("[data-lb-txt]").textContent = f.cap;
    $("[data-lb-shop]").innerHTML = f.looks.length ? "In this frame: " + f.looks.map((id) => `<a class="textlink" href="#/find/${id}">${esc(byId[id].name)}</a>`).join(", ") : "";
  }
  function openFrame(i) {
    showFrame(i);
    if (lbEl.hidden) {
      lbEl.hidden = false;
      pushLayer(lbEl, closeLb);
      setTimeout(() => $(".lb__close", lbEl).focus({ preventScroll: true }), 30);
    }
  }
  function closeLb() {
    if (lbEl.hidden) return;
    lbEl.hidden = true;
    popLayer(lbEl);
  }

  /* ---------- Signup ---------- */
  function initSignup() {
    const form = $("[data-signup]");
    const err = $("[data-signup-error]");
    const member = $("[data-member]");
    const show = (rec) => {
      $("[data-member-no]").textContent = String(rec.no).padStart(4, "0");
      $("[data-member-mail]").textContent = rec.email;
      member.hidden = false;
      form.hidden = true;
    };
    const saved = load(LIST_KEY, null);
    if (saved && saved.email) show(saved);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        err.textContent = "That email doesn’t look right. Try again.";
        form.email.focus();
        return;
      }
      err.textContent = "";
      const no = 101 + ([...email].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 9973, 5381) % 899);
      const rec = { email, no };
      save(LIST_KEY, rec);
      show(rec);
    });
  }

  /* ---------- Countdown ---------- */
  function initCountdown() {
    const ann = $(".ann");
    const el = (k) => $(`[data-cd="${k}"]`);
    const tick = () => {
      const ms = DROP_AT.getTime() - Date.now();
      if (ms <= 0 || isLive) {
        if (!isLive) { isLive = true; renderCheckout(); }
        ann.classList.add("is-live");
        $("[data-cd-label]").textContent = "Drop 001 is live. When it’s gone, it’s gone.";
        return false;
      }
      const s = Math.floor(ms / 1000);
      el("d").textContent = pad2(Math.floor(s / 86400));
      el("h").textContent = pad2(Math.floor((s % 86400) / 3600));
      el("m").textContent = pad2(Math.floor((s % 3600) / 60));
      el("s").textContent = pad2(s % 60);
      return true;
    };
    if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }
  }

  /* ---------- Scroll bits ---------- */
  function initReveal() {
    const els = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach((e) => io.observe(e));
  }
  // "New attitude." wears in as you scroll, like a tee through the wash
  function initWear() {
    const el = $("[data-wear]");
    if (!el || reduceMotion) return;
    let ticking = false;
    const steps = [[0.12, null], [0.4, "20"], [0.7, "50"], [Infinity, "100"]];
    const run = () => {
      ticking = false;
      // starts clean, wears in as it rises past the middle of the screen
      const top = el.getBoundingClientRect().top;
      const p = (innerHeight * 0.5 - top) / (innerHeight * 0.45);
      const g = steps.find(([t]) => p < t)[1];
      if (g) el.dataset.grade = g; else delete el.dataset.grade;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- Boot ---------- */
  $$("[data-barcode]").forEach(drawBarcode);
  $$('[data-todo]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); toast("Socials go live with the drop."); }));
  initRack();
  initBag();
  initPv();
  initLook();
  initSignup();
  initCountdown();
  initReveal();
  initWear();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => document.body.classList.add("is-ready"));
})();
