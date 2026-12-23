(() => {
  const C = window.CHEF;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const src = n => `assets/ingredients/${n}.webp`;
  const cache = {};
  const pic = n => cache[n] || (cache[n] = Object.assign(new Image(), { src: src(n) }));

  function fit(canvas) {
    const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx, w, h };
  }
  function draw(ctx, p) {
    const im = pic(p.n);
    if (!im.complete || !im.naturalWidth) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.drawImage(im, -p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
  }

  /* ---------- رمي المكونات: يشتغل من أي مكان في الصفحة ---------- */
  const THROW = ["tomato", "garlic", "lemon", "hot_pepper", "carrot", "olive", "onion", "egg", "potato", "bell_pepper", "herb", "cheese_wedge", "shrimp"];
  const bCanvas = $(".burst");
  let bits = [], bView, bRun = false, bLast = 0;
  function burst(x, y, names = THROW, count = 11) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + rand(-1.25, 1.25), v = rand(480, 1050);
      bits.push({ n: names[(Math.random() * names.length) | 0], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(0, 6), vr: rand(-7, 7), s: rand(38, 84) });
    }
    if (bits.length > 90) bits = bits.slice(-90);
    if (!bRun) { bRun = true; bView = fit(bCanvas); bLast = performance.now(); requestAnimationFrame(bTick); }
  }
  function bTick(t) {
    const dt = Math.min((t - bLast) / 1000, .034); bLast = t;
    const { ctx, w, h } = bView;
    ctx.clearRect(0, 0, w, h);
    bits = bits.filter(p => p.y < h + 100);
    for (const p of bits) {
      p.vy += 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      draw(ctx, p);
    }
    if (bits.length) requestAnimationFrame(bTick); else bRun = false;
  }

  /* ---------- الهيرو: المكونات بتنفجر من ورا الشيف وتطفو ---------- */
  const hero = $(".hero"), back = $(".hero-back"), front = $(".hero-front");
  // [الاسم، x، y، الحجم، قدّام الشيف؟]
  const WIDE = [
    ["tomato", .375, .075, .125, 0], ["lemon", .655, .16, .12, 0], ["potato", .285, .62, .15, 0], ["hot_pepper", .7, .6, .13, 0],
    ["garlic", .06, .56, .12, 0], ["herb", .94, .56, .13, 0], ["carrot", .17, .7, .13, 0], ["onion", .5, .07, .1, 0],
    ["cheese_wedge", .025, .22, .11, 0], ["egg", .8, .11, .085, 0], ["bell_pepper", .36, .93, .17, 1], ["shrimp", .655, .9, .15, 1],
    ["olive", .205, .53, .07, 1], ["olive", .81, .6, .065, 1], ["leafy_green", .23, .96, .15, 1]
  ];
  const TALL = [
    ["tomato", .13, .36, .115, 0], ["lemon", .88, .33, .1, 0], ["potato", .07, .53, .1, 0], ["hot_pepper", .93, .49, .1, 0],
    ["garlic", .24, .28, .07, 0], ["onion", .74, .275, .07, 0], ["bell_pepper", .1, .71, .12, 1],
    ["shrimp", .9, .69, .115, 1], ["olive", .19, .455, .045, 1], ["herb", .83, .42, .07, 0]
  ];
  let parts = [], bk, fr, look = { x: 0, y: 0 }, eye = { x: 0, y: 0 }, mouse = { x: -999, y: -999 }, visible = true, last = 0, running = false;

  function layout(first) {
    bk = fit(back); fr = fit(front);
    const set = bk.w > 820 ? WIDE : TALL, unit = bk.h;
    const cx = bk.w / 2, cy = bk.h * .5;
    if (parts.length !== set.length || parts.set !== set) { parts = set.map(() => ({})); parts.set = set; }
    set.forEach(([n, fx, fy, s, f], i) => {
      const p = parts[i], hx = fx * bk.w, hy = fy * bk.h, fresh = p.x === undefined;
      Object.assign(p, { n, hx, hy, s: s * unit, f, ph: i * 1.7 });
      if (fresh) Object.assign(p, first && !calm
        ? { x: cx, y: cy, vx: (hx - cx) * 5, vy: (hy - cy) * 5 - 300, r: rand(-3, 3), vr: rand(-6, 6), hr: rand(-.35, .35) }
        : { x: hx, y: hy, vx: 0, vy: 0, r: rand(-.3, .3), vr: 0, hr: rand(-.3, .3) });
    });
    if (calm) paint();
  }
  function paint() {
    bk.ctx.clearRect(0, 0, bk.w, bk.h); fr.ctx.clearRect(0, 0, fr.w, fr.h);
    for (const p of parts) draw((p.f ? fr : bk).ctx, p);
  }
  function tick(t) {
    if (!visible) { running = false; return; }
    const dt = Math.min((t - last) / 1000, .034); last = t;
    const sc = Math.min(scrollY / bk.h, 1), cx = bk.w / 2, cy = bk.h * .5;
    eye.x += (look.x - eye.x) * 4 * dt; eye.y += (look.y - eye.y) * 4 * dt;
    for (const p of parts) {
      const depth = (p.f ? 1.6 : .7) * p.s * .32;
      // مع السكرول المكونات تتناثر بعيد عن الشيف
      const tx = p.hx + (p.hx - cx) * sc * 1.5 - eye.x * depth, ty = p.hy + (p.hy - cy) * sc * 1.3 - eye.y * depth + Math.sin(t / 1100 + p.ph) * 9;
      let ax = (tx - p.x) * 26, ay = (ty - p.y) * 26;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy), R = 170;
      if (d < R && d > 1) { const k = (1 - d / R) * 5200; ax += dx / d * k; ay += dy / d * k; p.vr += dx / d * dt * 9; }
      const damp = Math.exp(-4.2 * dt);
      p.vx = (p.vx + ax * dt) * damp; p.vy = (p.vy + ay * dt) * damp;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vr = (p.vr + (p.hr + Math.sin(t / 1700 + p.ph) * .12 + sc * p.hr * 6 - p.r) * 14 * dt) * Math.exp(-3 * dt);
      p.r += p.vr * dt;
    }
    paint(); requestAnimationFrame(tick);
  }
  function start() { if (!running && !calm) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  const names = [...new Set([...WIDE, ...TALL].map(a => a[0]))];
  Promise.all(names.map(n => pic(n).decode().catch(() => {}))).then(() => { layout(true); start(); });
  THROW.forEach(pic);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && bk) start(); }).observe(hero);
  hero.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const b = hero.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top };
    look = { x: mouse.x / b.width * 2 - 1, y: mouse.y / b.height * 2 - 1 };
  });
  hero.addEventListener("pointerleave", () => { mouse = { x: -999, y: -999 }; look = { x: 0, y: 0 }; });
  hero.addEventListener("click", e => { if (!e.target.closest("a")) burst(e.clientX, e.clientY); });
  addEventListener("resize", () => { if (bk) layout(false); if (bRun) bView = fit(bCanvas); });

  /* ---------- محتوى الطاسة ---------- */
  const at = (i, n, r, off = 0) => { const a = i / n * Math.PI * 2 + off; return [300 + Math.cos(a) * r, 300 + Math.sin(a) * r]; };
  let g = "";
  for (let i = 0; i < 11; i++) { const [x, y] = at(i, 11, i % 2 ? 165 : 95, .4); g += `<path d="M-24 0a24 20 0 0 1 48 0" transform="translate(${x} ${y}) rotate(${i * 67})"/>`; }
  $(".c1").innerHTML = g; g = "";
  for (let i = 0; i < 12; i++) { const [x, y] = at(i, 12, i % 2 ? 182 : 120, .1); g += `<path stroke="${i % 3 ? "#4fae3f" : "#ff8a1f"}" d="M-20 0q20 -12 40 0" transform="translate(${x} ${y}) rotate(${i * 49})"/>`; }
  $(".c2").innerHTML = g; g = "";
  for (let i = 0; i < 20; i++) { const [x, y] = at(i, 20, [70, 130, 185, 30][i % 4], .25); g += `<path d="M0 -11q12 9 0 22q-12 -13 0 -22" transform="translate(${x} ${y}) rotate(${i * 73})"/>`; }
  $(".c5").innerHTML = g; g = "";
  for (let i = 0; i < 16; i++) { const [x, y] = at(i, 16, [60, 120, 175, 195][i % 4], .6); g += `<circle cx="${x}" cy="${y}" r="${6 + i % 4 * 3}" style="animation-delay:-${(i * .37 % 1.5).toFixed(2)}s"/>`; }
  $(".bubbles").innerHTML = g;

  /* ---------- أنيميشن ---------- */
  if (window.gsap && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".chef", { yPercent: 70, duration: 1.1, ease: "back.out(1.25)" });
    gsap.from(".name span", { yPercent: 45, scale: .7, opacity: 0, duration: .9, stagger: .12, delay: .15, ease: "back.out(1.7)" });

    // العمق: الاسم والشيف بيتحركوا بسرعات مختلفة مع الماوس
    const to = (s, p) => gsap.quickTo(s, p, { duration: .9, ease: "power3.out" });
    const cx = to(".chef", "x"), nx = to(".name", "x"), ny = to(".name", "y");
    const drift = (x, y) => { cx(x * -14); nx(x * 20); ny(y * 12); };
    hero.addEventListener("pointermove", e => { if (e.pointerType !== "touch") drift(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
    hero.addEventListener("pointerleave", () => drift(0, 0));
    // مع السكرول الاسم بيتفتح على الجنبين
    gsap.utils.toArray(".name span").forEach((s, i) => gsap.fromTo(s, { x: 0 }, { x: () => innerWidth * (i ? -.3 : .3), ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .4, invalidateOnRefresh: true } }));

    const cook = $(".cook"); cook.classList.add("live");
    const steps = $$(".steps li"), wrap = $(".pan-wrap");
    const parts = [
      [".c1 path"], [".c2 path"], [".sauce"], [".egg"], [".c5 path", ".bread"]
    ];
    gsap.set(".c1 path,.c2 path,.c5 path,.egg,.sauce", { scale: 0, transformOrigin: "50% 50%" });
    gsap.set(".bread", { xPercent: -160, rotation: -120, opacity: 0 });
    gsap.set(steps[0], { autoAlpha: 1 });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: cook, start: "top top", end: "bottom bottom", scrub: .5, invalidateOnRefresh: true },
      onUpdate() { const t = this.time(); bars.forEach((b, i) => b.style.setProperty("--p", Math.min(Math.max(t - i, 0), 1).toFixed(3))); } });
    const bars = steps.map((li, i) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", $("h3", li).textContent);
      b.append(document.createElement("i")); $(".progress").append(b);
      b.onclick = () => { const s = tl.scrollTrigger; scrollTo({ top: s.start + (s.end - s.start) * (i + .97) / tl.duration(), behavior: "smooth" }); };
      return b;
    });
    steps.forEach((li, i) => {
      if (i) {
        tl.to(steps[i - 1], { autoAlpha: 0, y: -40, duration: .18 }, i);
        tl.fromTo(li, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .22 }, i + .14);
      }
      $$(`.fly[data-s="${i}"]`).forEach((f, k) => {
        const t0 = i + .16 + k * .12;
        tl.to(f, { x: () => wrap.clientWidth / 2 - f.offsetLeft, y: () => wrap.clientHeight / 2 - f.offsetTop, rotation: k ? -260 : 260, duration: .38, ease: "power2.in" }, t0);
        tl.to(f, { scale: .3, opacity: 0, duration: .12 }, t0 + .28);
      });
      parts[i].forEach(sel => {
        if (sel === ".bread") tl.to(sel, { xPercent: 0, rotation: 0, opacity: 1, duration: .4, ease: "back.out(1.3)" }, i + .4);
        else tl.to(sel, { scale: 1, duration: .35, stagger: { amount: .15 }, ease: i === 2 ? "power2.out" : "back.out(1.8)" }, i + .42);
      });
    });
    tl.to(".pan", { rotation: 14, transformOrigin: "50% 50%", duration: 5, ease: "none" }, 0);
    tl.to(".steam", { opacity: 1, duration: .5 }, .6).to(".steam", { opacity: .45, duration: .4 }, 4.5);
    tl.to(".bubbles", { opacity: 1, duration: .3 }, 2.6).to(".bubbles", { opacity: 0, duration: .3 }, 4.3);
    tl.to({}, { duration: .35 });

    gsap.fromTo(".pocket-pic img", { scale: 1.5 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".pocket", start: "top bottom", end: "center center", scrub: true } });
  }

  /* ---------- الأطباق ---------- */
  const KEY = "chef-amr-order";
  let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const chosen = new Set(), picked = new Set(C.dishes.map(d => d.name).filter(n => saved.includes(n)));
  const list = $(".dish-list"), picker = $(".picker"), clear = $(".clear"), pickedBox = $(".picked");
  const used = new Set(C.dishes.flatMap(d => d.items));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const icon = n => { const i = el("img"); i.src = src(n); i.alt = ""; i.loading = "lazy"; return i; };

  const chips = Object.entries(C.ingredients).filter(([k]) => used.has(k)).map(([k, label]) => {
    const b = el("button", "chip"); b.type = "button"; b.dataset.k = k;
    b.append(icon(k), label);
    b.onclick = () => { chosen.has(k) ? chosen.delete(k) : chosen.add(k); filter(); };
    picker.append(b); return b;
  });
  const rows = C.dishes.map(d => {
    const li = el("li", "dish"), text = el("div"), icons = el("div", "dish-icons"), add = el("button", "add");
    text.append(el("h3", "", d.name), el("p", "", d.note));
    icons.setAttribute("role", "img");
    icons.setAttribute("aria-label", "المكونات: " + d.items.map(n => C.ingredients[n] || n).join("، "));
    icons.append(...d.items.map(icon));
    add.type = "button";
    add.onclick = () => {
      if (picked.has(d.name)) picked.delete(d.name);
      else { picked.add(d.name); fly(icons); }
      syncPicked();
    };
    li.append(text, icons, add); list.append(li);
    return { d, li, add };
  });
  const has = (d, set) => [...set].every(k => d.items.includes(k));
  const countText = n => n === 1 ? "طبق واحد" : n === 2 ? "طبقين" : n <= 10 ? `${n} أطباق` : `${n} طبق`;

  // أيقونات الطبق بتطير على سلة الطلب
  const basket = $(".basket");
  function fly(icons) {
    if (!window.gsap || calm) return;
    [...icons.children].forEach((im, i) => {
      const b = im.getBoundingClientRect(), c = im.cloneNode(); c.className = "flying"; c.loading = "eager"; document.body.append(c);
      const x1 = innerWidth / 2 - 29, y1 = innerHeight - 75;
      gsap.timeline({ delay: i * .07, onComplete: () => { c.remove(); gsap.fromTo(basket, { scale: 1.07 }, { scale: 1, duration: .3, ease: "back.out(3)", overwrite: true }); } })
        .fromTo(c, { x: b.left }, { x: x1, duration: .7, ease: "power1.inOut" }, 0)
        .fromTo(c, { y: b.top }, { y: Math.min(b.top, y1) - 90, duration: .28, ease: "power2.out" }, 0)
        .to(c, { y: y1, duration: .42, ease: "power2.in" }, .28)
        .to(c, { rotation: 300, duration: .7 }, 0).to(c, { scale: .35, duration: .25 }, .45);
    });
  }
  const covered = new Set(); // السلة تستخبى فوق الواجهة والطبخة وقسم الطلب
  const syncBasket = () => { basket.hidden = false; basket.classList.toggle("away", !picked.size || covered.size > 0); };
  const cover = new IntersectionObserver(es => { es.forEach(e => covered[e.isIntersecting ? "add" : "delete"](e.target)); syncBasket(); }, { rootMargin: "0px 0px -25% 0px" });
  [hero, $(".cook"), $(".order")].forEach(s => cover.observe(s));
  // على الموبايل مفيش hover، فالمكونات تتفرد لما الطبق يوصل نص الشاشة
  const near = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("near", e.isIntersecting)), { rootMargin: "-35% 0px -35% 0px" });
  rows.forEach(r => near.observe(r.li));

  function filter() {
    const before = new Map(rows.filter(r => !r.li.hidden).map(r => [r, r.li.getBoundingClientRect().top]));
    rows.forEach(r => r.li.hidden = !has(r.d, chosen));
    chips.forEach(b => {
      const on = chosen.has(b.dataset.k);
      b.setAttribute("aria-pressed", on);
      b.disabled = !on && !C.dishes.some(d => has(d, new Set([...chosen, b.dataset.k])));
    });
    const left = rows.filter(r => !r.li.hidden);
    $(".count span").textContent = countText(left.length);
    clear.hidden = !chosen.size;
    if (window.gsap && !calm) {
      left.forEach(r => {
        const now = r.li.getBoundingClientRect().top;
        if (before.has(r)) gsap.fromTo(r.li, { y: before.get(r) - now }, { y: 0, duration: .45, ease: "power3.out", clearProps: "transform" });
        else gsap.fromTo(r.li, { opacity: 0 }, { opacity: 1, duration: .35, clearProps: "opacity" });
      });
      ScrollTrigger.refresh();
    }
  }
  clear.onclick = () => { chosen.clear(); filter(); chips[0].focus({ preventScroll: true }); };

  function syncPicked() {
    try { localStorage.setItem(KEY, JSON.stringify([...picked])); } catch {}
    if (picked.size) $(".basket-count").textContent = countText(picked.size) + " في طلبك";
    syncBasket();
    rows.forEach(({ d, add }) => {
      const on = picked.has(d.name);
      add.setAttribute("aria-pressed", on); add.textContent = on ? "اتضاف" : "ضيفه للطلب";
      add.setAttribute("aria-label", `${on ? "اتضاف للطلب" : "ضيفه للطلب"}: ${d.name}`);
    });
    pickedBox.replaceChildren();
    if (!picked.size) { const a = el("a", "", "اختار من الأطباق"); a.href = "#dishes"; pickedBox.append(a); }
    picked.forEach(n => {
      const b = el("button", "", n); b.type = "button"; b.setAttribute("aria-label", "شيل " + n); b.append(el("span", "", "×"));
      b.onclick = () => { picked.delete(n); syncPicked(); }; pickedBox.append(b);
    });
  }
  filter(); syncPicked();

  /* ---------- الفار ---------- */
  $(".pocket-pic").onclick = e => {
    const b = e.currentTarget.getBoundingClientRect();
    burst(b.left + b.width / 2, b.top + b.height * .55, ["cheese_wedge", "cheese_wedge", "garlic", "tomato", "herb", "bread"], 16);
  };

  /* ---------- الطلب ---------- */
  const form = $("form"), nameIn = form.elements.name, err = $("#e-name");
  const now = new Date();
  form.elements.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const nameState = bad => { err.hidden = !bad; nameIn.setAttribute("aria-invalid", bad); };
  nameIn.oninput = () => nameState(false);
  form.onsubmit = e => {
    e.preventDefault();
    const v = k => form.elements[k].value.trim();
    if (!v("name")) { nameState(true); nameIn.focus(); return; }
    nameState(false);
    const msg = ["أهلًا شيف عمرو، أنا " + v("name"),
      v("date") && "اليوم: " + v("date"), v("count") && "عدد الأفراد: " + v("count"),
      picked.size && "الأطباق: " + [...picked].join("، "), v("note") && "ملاحظات: " + v("note")].filter(Boolean).join("\n");
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };
  const social = Object.entries(C.social).filter(([, u]) => u);
  $(".social").hidden = !social.length;
  social.forEach(([n, u]) => { const li = el("li"), a = el("a", "", n); a.href = u; a.target = "_blank"; a.rel = "noopener"; li.append(a); $(".social").append(li); });

  if (window.ScrollTrigger) addEventListener("load", () => ScrollTrigger.refresh());
})();
