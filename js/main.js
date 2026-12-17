// MUCHO ® Coffee & Kindness · demo de Alejo Martín Fernández
import { initKit } from '../kit/kit.js?v=1';
import { popup } from '../kit/core/ui.js?v=1';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mq = matchMedia('(max-width:767px)');
const espera = (ms) => new Promise(r => setTimeout(r, ms));

// ---------- SVG en línea (heredan el color) ----------
const cache = {};
await Promise.all($$('[data-svg]').map(async el => {
  const n = el.dataset.svg; cache[n] = cache[n] || fetch(`img/${n}.svg`).then(r => r.text()).catch(() => '');
  el.innerHTML = await cache[n]; el.querySelector('svg')?.setAttribute('aria-hidden', 'true');
}));

// ---------- horarios en vivo (hora de Buenos Aires) ----------
const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
const DIA = ahora.getDay(), MIN = ahora.getHours() * 60 + ahora.getMinutes();
const abreEl = (d) => (d === 0 || d === 6) ? 540 : 480;
const hh = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} hs`;
function estadoCasa(casa) {
  const cierraLun = casa === 'gorriti';
  const abierto = (d) => !(cierraLun && d === 1);
  if (abierto(DIA) && MIN >= abreEl(DIA) && MIN < 1200) return { ab: true, txt: 'abierto hasta las 20:00 hs' };
  if (abierto(DIA) && MIN < abreEl(DIA)) return { ab: false, txt: `abre hoy a las ${hh(abreEl(DIA))}` };
  for (let i = 1; i < 8; i++) { const d = (DIA + i) % 7; if (abierto(d)) return { ab: false, txt: `${i === 1 ? 'abre mañana' : 'abre el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d]} a las ${hh(abreEl(d))}` }; }
}
$$('.chip[data-casa]').forEach(c => { const e = estadoCasa(c.dataset.casa); c.classList.toggle('cerrado', !e.ab); c.querySelector('span').textContent = e.txt; });
$$('[data-estado]').forEach(p => { if (p.tagName === 'HEADER') return; const e = estadoCasa(p.dataset.estado); p.classList.toggle('cerrado', !e.ab); p.textContent = (e.ab ? 'Abierto ahora · ' : 'Cerrado ahora · ') + e.txt; });

// ---------- hero: fotos del corte y el perro sobre la luz ----------
const fotos = $$('.hero .corte img');
const primera = fotos[0];
const lista = () => { $('.hero .corte').classList.add('lista'); primera.classList.add('on'); };
if (primera.complete && primera.naturalWidth) lista(); else primera.addEventListener('load', lista, { once: true });
let fi = 0;
if (!quieto) setInterval(() => {
  if (document.hidden) return;
  const sig = fotos[(fi + 1) % fotos.length];
  if (!sig.complete || !sig.naturalWidth) { sig.loading = 'eager'; return; }
  fotos[fi].classList.remove('on'); fi = (fi + 1) % fotos.length; sig.classList.add('on');
}, 4500);
setTimeout(() => fotos.slice(1).forEach(f => { f.loading = 'eager'; }), 2500);
function sentarPerro() {
  const h = $('.hero'), p = $(mq.matches ? '.luz-m path' : '.luz-d path'), perro = $('.hero .perro');
  if (!h.offsetWidth || !p.getTotalLength) return;
  const W = h.clientWidth, H = h.clientHeight, fx = mq.matches ? .30 : .83, L = p.getTotalLength();
  let lo = 0, hi = L; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (p.getPointAtLength(mid).x < fx) lo = mid; else hi = mid; }
  const y = p.getPointAtLength(lo).y * H, pw = perro.offsetWidth, ph = pw * 667 / 487;
  perro.style.transform = `translate(${fx * W - pw * .45}px,${y - ph + pw * .03}px)`;
}
function sentarPerroPie() {
  const pie = $('.pie'), svgL = $('.luz-pie'), p = $('.luz-pie path:last-of-type'), perro = $('.perro-pie');
  if (!pie.offsetWidth) return;
  const r = svgL.getBoundingClientRect(), W = r.width, H = r.height, fx = mq.matches ? .78 : .86, L = p.getTotalLength();
  let lo = 0, hi = L; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (p.getPointAtLength(mid).x < fx) lo = mid; else hi = mid; }
  const y = svgL.getBoundingClientRect().top - pie.getBoundingClientRect().top + p.getPointAtLength(lo).y * H, pw = perro.offsetWidth, ph = pw * 667 / 487;
  perro.style.transform = `translate(${fx * W - pw * .45}px,${y - ph + pw * .03}px)`;
}
sentarPerroPie(); addEventListener('resize', sentarPerroPie);
sentarPerro(); addEventListener('resize', sentarPerro); mq.addEventListener('change', sentarPerro);

// halo de la luz: dos trazos anchos debajo del núcleo (más barato que un filtro drop-shadow)
$$('svg.luz path').forEach(p => { ['h3', 'h2', 'h1'].forEach(c => { const h = p.cloneNode(); h.classList.add(c); h.removeAttribute('id'); p.before(h); }); });
// ---------- intro ----------
const intro = $('.intro');
if (document.documentElement.classList.contains('con-intro')) {
  await Promise.race([Promise.all([document.fonts.ready, new Promise(r => { if (primera.complete) r(); else primera.addEventListener('load', r, { once: true }); })]), espera(mq.matches ? 900 : 700)]);
  requestAnimationFrame(() => intro.classList.add('encender'));
  await espera(mq.matches ? 950 : 1050);
  const destino = $('.hero .wm'), mk = $('.intro .marca');
  const de = mk.getBoundingClientRect(), a = destino.getBoundingClientRect();
  destino.style.opacity = 0;
  mk.style.transition = 'transform .62s cubic-bezier(.6,0,.2,1)'; mk.style.transformOrigin = '0 0';
  mk.style.transform = `translate(${a.left - de.left - de.width / 2}px,${a.top - de.top - de.height / 2}px) scale(${a.width / de.width})`;
  intro.classList.add('salir');
  await espera(630);
  destino.style.opacity = ''; intro.remove(); document.documentElement.classList.remove('con-intro');
} else intro.remove();
entraHero();
function entraHero() {
  if (quieto) return;
  $$('.hero .tag,.hero .bajada,.hero .acciones,.casas-chips,.hero .perro,.barra .pedido-btn').forEach((e, i) =>
    e.animate(e.classList.contains('perro') ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: i * 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  $$('.hero .luz path').forEach(p => { p.style.strokeDasharray = 1; p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); });
}

// ---------- entradas al scrollear ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .08 });
$$('.rv').forEach(e => io.observe(e));
// red de seguridad: lo que ya pasó por la pantalla queda visible aunque el observer no llegue a dispararse
let rvT = 0; addEventListener('scroll', () => { if (rvT) return; rvT = requestAnimationFrame(() => { rvT = 0; $$('.rv:not(.visto)').forEach(e => { if (e.getBoundingClientRect().top < innerHeight * .92) { e.classList.add('visto'); io.unobserve(e); } }); }); }, { passive: true });
const dibuja = (sel, o) => $$(sel).forEach(p => { p.style.strokeDasharray = 1; p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], o); });
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !quieto) { dibuja('.luz-pie path', { duration: 1300, easing: 'cubic-bezier(.6,0,.2,1)' }); o.disconnect(); } }, { threshold: .3 }).observe($('.pie'));
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !quieto) { dibuja('.vitrina .luz path', { duration: 1300, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); o.disconnect(); } }, { threshold: .4 }).observe($('.vitrina'));

// ---------- barra y menú ----------
const barra = $('.barra');
new IntersectionObserver(es => { barra.dataset.estado = es[0].isIntersecting ? 'hero' : 'abajo'; }, { rootMargin: '-70px 0px 0px 0px' }).observe($('.hero .muro'));
const menu = $('#menu'), sello = $('.sello');
let scrollY0 = 0;
function abrirMenu(si) {
  menu.hidden = !si; sello.setAttribute('aria-expanded', si); sello.setAttribute('aria-label', si ? 'Cerrar el menú' : 'Abrir el menú');
  if (si) { scrollY0 = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollY0}px;left:0;right:0`; }
  else { document.body.style.cssText = ''; scrollTo({ top: scrollY0, behavior: 'instant' }); }
}
sello.addEventListener('click', () => abrirMenu(menu.hidden));
menu.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); abrirMenu(false); $(a.getAttribute('href'))?.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) abrirMenu(false); });

// ---------- KIT ----------
const SELLO = { veggie: '<span class="sello-v et" title="Vegano">V</span>', sintacc: '<span class="sello-lg et" title="Libre de gluten">LG</span>' };
let CFG = null;
const kit = await initKit({
  config: 'cliente.json',
  badge: true,
  imagenes: { lqip: 'img/lqip.json' },
  carrito: { label: 'Tu MUCHO' },
  carta: {
    itemClass: 'item',
    template: (p, ctx) => {
      const et = (p.etiquetas || []);
      const sellos = et.map(t => SELLO[t] || '').join('') + (et.includes('nuevo') ? '<span class="nuevo">NUEVO</span>' : '');
      const vs = p.variantes || [];
      const precio = vs.length ? `desde ${ctx.money(Math.min(...vs.map(v => v.precio)))}` : (ctx.money(p.precio) ?? 'Consultar');
      const accion = p.categoria === 'tortas' ? `<button type="button" class="piedra-btn encargar-btn" data-encargo="${p.id}">Encargar</button>`
        : (ctx.carrito && ctx.pedible(p) ? `<div data-kit-qty="${p.id}"></div>` : '');
      return `<div class="i-main">${p.foto ? `<span class="i-mini"><img src="${ctx.asset(p.foto)}" alt="" width="56" height="56" loading="lazy"></span>` : ''}
        <div class="i-txt"><p class="i-nom">${p.nombre}${sellos}</p>${p.descripcion ? `<p class="i-desc">${p.descripcion}</p>` : ''}</div></div>
        <div class="i-side"><span class="i-precio">${precio}</span>${accion}</div>`;
    },
  },
});
CFG = kit.config;
const money = kit.money;
const prod = (id) => CFG.carta.productos.find(p => p.id === id);

// contador del pedido en la barra (el kit lleva la cuenta)
function cuenta() {
  let n = 0; try { const d = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /carrito|cart/i.test(k) && k.includes(CFG.id)) || 'null')); if (d) n = (d.items || d.lineas || d).reduce?.((a, i) => a + (i.n || i.cant || i.qty || 1), 0) || 0; } catch (_) { /* nada */ }
  return n;
}
const pedidoBtn = $('.pedido-btn b');
const fab = document.querySelector('.kit-fab');
function syncCuenta() { const n = fab ? Number(fab.querySelector('.kit-fab__n')?.textContent || 0) : cuenta(); if (pedidoBtn.textContent !== String(n)) { pedidoBtn.textContent = n; $('.pedido-btn').classList.remove('bump'); void pedidoBtn.offsetWidth; $('.pedido-btn').classList.add('bump'); } }
if (fab) new MutationObserver(syncCuenta).observe(fab, { subtree: true, childList: true, characterData: true });
syncCuenta();

// ---------- carta: encabezado por sección, foto al costado, anterior / siguiente ----------
const cartaEl = $('#carta-principal'), fotoBox = $('.carta-foto img'), fotoTxt = $('.carta-foto p');
let fotoActual = '';
function mostrarFoto(item) {
  if (!item || !fotoBox) return;
  const src = item.dataset.photo.replace('/t', '/p'), nom = item.querySelector('.i-nom')?.childNodes[0]?.textContent || '';
  if (src === fotoActual) return; fotoActual = src;
  const im = new Image(); im.src = src; fotoBox.classList.add('fuera');
  (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { fotoBox.src = src; fotoBox.classList.remove('fuera'); fotoTxt.textContent = nom; });
}
function panelActivo() { return $$('.kit-carta__panel', cartaEl).find(p => !p.hidden); }
// hojas de alto fijo: cada sección se muestra de a POR_HOJA platos
const porHoja = () => (mq.matches ? (innerHeight < 760 ? 3 : innerHeight < 800 ? 4 : 5) : innerHeight < 720 ? 4 : innerHeight < 960 ? 5 : 7);
function hojas(p) { return Math.max(1, Math.ceil($$('.kit-item', p).length / porHoja())); }
function verHoja(p, k, animar = false) {
  p.dataset.hoja = k; const N = porHoja();
  $$('.kit-item', p).forEach((it, i) => it.classList.toggle('fuera-hoja', Math.floor(i / N) !== k));
  if (animar && !quieto) $$('.kit-item:not(.fuera-hoja)', p).forEach((it, i) => it.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 45, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  const inf = p.querySelector('.hoja-info'); if (inf) inf.textContent = hojas(p) > 1 ? `hoja ${k + 1} de ${hojas(p)}` : '';
}
window.__alto = () => altoFijo();
function altoFijo() {
  // el alto de la carta es el de la hoja más alta: cambiar de hoja o de sección no mueve la página
  const panels = $$('.kit-carta__panel', cartaEl); let max = 0; panels.forEach(p => { p.style.minHeight = ''; });
  const antes = panels.map(p => p.hidden); panels.forEach(p => { p.hidden = true; });
  panels.forEach(p => { const k0 = Number(p.dataset.hoja || 0); p.hidden = false; for (let k = 0; k < hojas(p); k++) { verHoja(p, k); max = Math.max(max, p.offsetHeight); } verHoja(p, k0); p.hidden = true; });
  panels.forEach((p, i) => { p.hidden = antes[i]; });
  panels.forEach(p => { p.style.minHeight = max + 'px'; });
}
function navSecciones() {
  const tabs = $$('.kit-tab', cartaEl), i = tabs.findIndex(t => t.classList.contains('is-on'));
  const p = panelActivo(); const k = Number(p?.dataset.hoja || 0), nh = p ? hojas(p) : 1;
  const [pv, nx] = [$('.nav-sec.prev'), $('.nav-sec.next')];
  pv.disabled = i <= 0 && k === 0; nx.disabled = i >= tabs.length - 1 && k >= nh - 1;
  pv.querySelector('span').textContent = k > 0 ? 'Hoja anterior' : (tabs[i - 1]?.textContent || '');
  nx.querySelector('span').textContent = k < nh - 1 ? `Más ${tabs[i]?.textContent.toLowerCase()}` : (tabs[i + 1]?.textContent || '');
  const f = p && $('.item[data-photo]:not(.fuera-hoja)', p); if (f) mostrarFoto(f);
  const on = tabs[i]; if (on && mq.matches) on.parentElement.scrollTo({ left: on.offsetLeft - 20, behavior: quieto ? 'auto' : 'smooth' });
}
document.addEventListener('kit:carta', (e) => {
  if (e.detail.el !== cartaEl) return;
  const cats = e.detail.categorias || [];
  $$('.kit-carta__panel', cartaEl).forEach(p => {
    const id = p.id.split('-p-')[1], c = cats.find(x => x.id === id); if (!c || p.querySelector('.sec-cab')) return;
    const n = p.querySelectorAll('.kit-item').length;
    p.insertAdjacentHTML('afterbegin', `<div class="sec-cab"><h3>${c.nombre}</h3><span class="n">${n} opciones</span><span class="hoja-info"></span>${c.bajada ? `<p>${c.bajada}</p>` : ''}</div>`);
    verHoja(p, 0);
  });
  altoFijo(); requestAnimationFrame(() => setTimeout(() => { altoFijo(); navSecciones(); }, 60));
  navSecciones();
});
cartaEl.addEventListener('click', e => { if (e.target.closest('.kit-tab')) requestAnimationFrame(() => { const p = panelActivo(); if (p) verHoja(p, Number(p.dataset.hoja || 0), true); navSecciones(); }); });
cartaEl.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const it = e.target.closest('.item[data-photo]'); if (it) mostrarFoto(it); });
$$('.nav-sec').forEach(b => b.addEventListener('click', () => {
  const tabs = $$('.kit-tab', cartaEl), i = tabs.findIndex(t => t.classList.contains('is-on'));
  const p = panelActivo(), k = Number(p?.dataset.hoja || 0), sig = b.classList.contains('next');
  if (sig && k < hojas(p) - 1) { verHoja(p, k + 1, true); navSecciones(); }
  else if (!sig && k > 0) { verHoja(p, k - 1, true); navSecciones(); }
  else { const t = tabs[i + (sig ? 1 : -1)]; if (!t) return; t.click(); const q = panelActivo(); if (q) { verHoja(q, sig ? 0 : hojas(q) - 1, true); navSecciones(); } }
  const top = cartaEl.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: quieto ? 'auto' : 'smooth' });
}));

// ---------- WOW: la palabra que se estira ----------
const NIV = [
  { corto: 'Antojo', que: 'Un antojo', tit: 'Mucho', items: [['cortado', 'Cortado', '088'], ['medialuna', 'Medialuna de manteca', '060']] },
  { corto: 'Merienda', que: 'La merienda', tit: 'Muucho', items: [['flat-white', 'Flat white', '068'], ['roll-canela', 'Roll de canela', '044']] },
  { corto: 'Desayuno', que: 'El desayuno', tit: 'Muuucho', items: [['latte', 'Latte', '077'], ['french-toast', 'French toast', '028']] },
  { corto: 'Brunch', que: 'El brunch', tit: 'Muuuucho', items: [['mucho-power', 'Mucho power', '052'], ['iced-matcha', 'Iced matcha latte', '115'], ['porcion-cheesecake-frambuesas', 'Cheesecake de frambuesas', '041']] },
].map(v => ({ ...v, total: v.items.reduce((a, [id]) => a + (prod(id)?.precio || 0), 0) }));
const S = 146, G = 24, W0 = 478;
function glifos(n) {
  const nu = Math.ceil(n - 1e-6); let d = '';
  d += `M23 540V58A35 35 0 0 1 93 58V540M93 58A35 35 0 0 1 163 58V540`;
  for (let i = 0; i < nu; i++) { const x = 210 + i * S, k = Math.min(1, Math.max(0, n - i)), h = k * 192; d += `M${x + 23} 0V${h}` + (k > .25 ? `A38 38 0 0 0 ${x + 99} ${h}V0` : ''); }
  const cx = 210, cw = n * S - G, cy = 294, cb = 517;
  d += `M${cx + cw} ${cy}H${cx + 61}A38 38 0 0 0 ${cx + 23} ${cy + 38}V${cb - 38}A38 38 0 0 0 ${cx + 61} ${cb}H${cx + cw}`;
  const hx = cx + cw + G; d += `M${hx + 23} 0V540M${hx + 99} 0V540M${hx + 23} 372H${hx + 99}`;
  const ox = hx + 122 + G; d += `M${ox + 23} 61A38 38 0 0 1 ${ox + 99} 61V479A38 38 0 0 1 ${ox + 23} 479Z`;
  return { d, w: W0 + n * S };
}
const pal = $('.palabra'), svg = $('.palabra svg'), path = $('#glifos'), tir = $('.tirador'), ficha = $('.ficha'), bandeja = $('.bandeja');
const desk = matchMedia('(min-width:768px)');
const hx = (nn, k, B) => (B - (W0 + nn * S) * k) / 2 + (210 + (nn - 1) * S + 61) * k;
let n = 1, dest = 1, vel = 0, raf = 0, nivel = 0;
function pinta() {
  const g = glifos(n); path.setAttribute('d', g.d); svg.setAttribute('viewBox', `0 0 ${g.w} 540`);
  const k = pal.clientHeight / 540, B = pal.clientWidth; svg.style.left = ((B - g.w * k) / 2) + 'px'; tir.style.left = hx(n, k, B) + 'px';
  const stop = i => B / 2 + (i - 1.5) * Math.min(170, B / 4.4);
  $$('.niveles button').forEach((b, i) => { b.style.left = desk.matches ? stop(i) + 'px' : ''; });
  const bt = $$('.niveles button')[nivel];
  const fx = bt ? bt.getBoundingClientRect().left + bt.offsetWidth / 2 - ficha.getBoundingClientRect().left : ficha.clientWidth / 2;
  ficha.style.setProperty('--flecha', Math.min(ficha.clientWidth - 40, Math.max(40, fx)) + 'px');
}
function anima() { const f = (dest - n) * 0.16; vel = vel * 0.62 + f; n += vel; if (Math.abs(dest - n) < 0.002 && Math.abs(vel) < 0.002) { n = dest; vel = 0; pinta(); raf = 0; return; } pinta(); raf = requestAnimationFrame(anima); }
function ir(x) { dest = Math.max(1, Math.min(4, x)); if (quieto) { n = dest; pinta(); return; } if (!raf) raf = requestAnimationFrame(anima); }
function platos(v, anim = true) {
  $$('.plato', bandeja).forEach(p => { p.classList.add('fuera'); setTimeout(() => p.remove(), 320); });
  const s = desk.matches ? Math.min(160, bandeja.clientHeight) : Math.min(104, bandeja.clientHeight - 6), m = v.items.length;
  v.items.forEach(([, nom, f], i) => {
    const off = (i - (m - 1) / 2) * s * 1.08;
    const el = document.createElement('span'); el.className = 'plato';
    el.style.cssText = `--s:${s}px;left:calc(50% + ${off}px);--r:${[-6, 5, -3][i % 3]}deg`;
    el.innerHTML = `<img src="img/p${f}.webp" alt="" width="640" height="853">`;
    bandeja.appendChild(el);
    setTimeout(() => el.classList.add('on'), (anim ? 120 : 0) + i * 110);
  });
}
function elige(i, anim = true) {
  nivel = i; const v = NIV[i]; $$('.niveles button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); requestAnimationFrame(pinta);
  const set = () => { $('.ficha .que').textContent = v.que; $('.ficha h3').textContent = v.tit; $('.ficha ul').innerHTML = v.items.map(([, t]) => `<li>${t}</li>`).join(''); $('.ficha .total').textContent = money(v.total); };
  platos(v, anim);
  if (!anim) { set(); return; }
  ficha.classList.add('anim'); setTimeout(() => { set(); ficha.classList.remove('anim'); }, 220);
}
$('.niveles').innerHTML = NIV.map(v => `<button type="button" aria-pressed="false">${v.corto}</button>`).join('');
$$('.niveles button').forEach((b, i) => b.addEventListener('click', () => { pal.classList.add('tocado'); ir(i + 1); elige(i); }));
elige(0, false); pinta();
let drag = null;
pal.addEventListener('pointerdown', e => { drag = { x: e.clientX, n0: dest, mov: false }; pal.setPointerCapture(e.pointerId); pal.classList.add('tocado'); });
pal.addEventListener('pointermove', e => {
  if (!drag) return; const k = pal.clientHeight / 540, dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.mov = true;
  const x = drag.n0 + dx / (S * k / 2); dest = Math.max(.85, Math.min(4.15, x)); if (!raf) raf = requestAnimationFrame(anima);
  const i = Math.round(Math.max(1, Math.min(4, x))) - 1; if (i !== nivel) elige(i);
});
const suelta = () => { if (!drag) return; if (!drag.mov) { const i = (nivel + 1) % 4; ir(i + 1); elige(i); } else ir(Math.round(Math.max(1, Math.min(4, dest)))); drag = null; };
pal.addEventListener('pointerup', suelta); pal.addEventListener('pointercancel', suelta);
pal.addEventListener('dragstart', e => e.preventDefault());
addEventListener('resize', pinta);
let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { $$('.kit-carta__panel', cartaEl).forEach(p => verHoja(p, 0)); altoFijo(); navSecciones(); }, 200); });
const ioW = new IntersectionObserver(es => { if (es[0].isIntersecting) { ioW.disconnect(); setTimeout(() => { if (!pal.classList.contains('tocado')) { ir(1.6); setTimeout(() => { if (!pal.classList.contains('tocado')) ir(1); }, 650); } }, 500); } }, { threshold: .5 });
ioW.observe(pal);
$('.sumar-plan').addEventListener('click', e => { NIV[nivel].items.forEach(([id]) => kit.carrito.agregar(id, 1, { origen: e.currentTarget })); setTimeout(() => kit.carrito.abrir(), 450); });

// ---------- tortas: vitrina y encargo ----------
const TORTAS = CFG.carta.productos.filter(p => p.categoria === 'tortas');
$$('[data-desde]').forEach(s => { const p = prod(s.dataset.desde); if (p?.variantes) s.textContent = 'entera desde ' + money(Math.min(...p.variantes.map(v => v.precio))); });
function encargo(id) {
  const st = { id: id || TORTAS[0].id, v: '20' };
  const f = document.createElement('div'); f.className = 'encargo-form';
  f.innerHTML = `<div class="grupo"><span class="lbl">¿Cuál?</span><div class="tortas-op">${TORTAS.map(t => `<button type="button" data-t="${t.id}">${t.foto ? `<img src="${t.foto.replace('/t', '/t')}" alt="" width="84" height="84">` : '<img src="img/isotipo.svg" alt="" width="84" height="84">'}${t.nombre}</button>`).join('')}</div></div>
    <div class="grupo"><span class="lbl">¿De qué tamaño?</span><div class="tam-op"></div></div>
    <div class="resumen"><div><b class="tot"></b><small class="sena"></small></div><button type="button" class="piedra-btn ok">Sumar y elegir el día</button></div>
    <p style="margin:14px 0 0;font-size:14px;color:var(--suave)">Al seguir elegís en qué casa la retirás y el día (con 48 h de anticipación).</p>`;
  const pinto = () => {
    const t = prod(st.id);
    $$('[data-t]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === st.id));
    $('.tam-op', f).innerHTML = t.variantes.map(v => `<button type="button" data-v="${v.id}" aria-pressed="${v.id === st.v}">${v.nombre.split(' · ')[0]}<small>${v.nombre.split(' · ')[1] || ''} · ${money(v.precio)}</small></button>`).join('');
    const pr = t.variantes.find(v => v.id === st.v).precio;
    $('.tot', f).textContent = money(pr); $('.sena', f).textContent = `Hoy pagás la mitad: ${money(pr / 2)}`;
  };
  f.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'); if (t) { st.id = t.dataset.t; pinto(); return; }
    const v = e.target.closest('[data-v]'); if (v) { st.v = v.dataset.v; pinto(); return; }
    if (e.target.closest('.ok')) { kit.carrito.agregar(st.id, 1, { variante: st.v, origen: e.target }); pop.close(); setTimeout(() => kit.carrito.abrir(), 320); }
  });
  pinto();
  const pop = popup({ titulo: 'Encargá tu torta entera', contenido: f });
}
$$('[data-torta]').forEach(b => b.addEventListener('click', () => encargo(b.dataset.torta)));
document.addEventListener('click', e => { const b = e.target.closest('[data-encargo]'); if (b) encargo(b.dataset.encargo || null); });
// arrastre con el mouse en la vitrina (cuando se desliza)
const fila = $('.vitrina .fila'); let fd = null;
fila.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || fila.scrollWidth <= fila.clientWidth) return; fd = { x: e.clientX, s: fila.scrollLeft, mov: false }; });
addEventListener('pointermove', e => { if (!fd) return; if (Math.abs(e.clientX - fd.x) > 5) fd.mov = true; fila.scrollLeft = fd.s - (e.clientX - fd.x); });
addEventListener('pointerup', () => { if (fd?.mov) fila.addEventListener('click', ev => ev.stopPropagation(), { capture: true, once: true }); fd = null; });

// ---------- gift card ----------
const tarjeta = $('.tarjeta');
tarjeta.addEventListener('click', () => tarjeta.classList.toggle('vuelta'));
$('[data-regalo]').addEventListener('click', () => {
  if (!kit.giftcards) return;
  const form = kit.giftcards.form();
  const pop = popup({ titulo: 'Regalá MUCHO', contenido: form });
  form.addEventListener('submit', () => setTimeout(() => pop.close(), 50));
});

// ---------- las dos casas: visor ----------
const galeria = $$('.m-foto img').map(i => ({ src: i.currentSrc.replace('-m.webp', '.webp') || i.src, alt: i.alt }));
function visor(i) {
  let k = i; const v = document.createElement('div'); v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Fotos del local');
  v.innerHTML = `<img alt=""><button class="vx" type="button" aria-label="Cerrar">✕</button><button class="vp" type="button" aria-label="Foto anterior">←</button><button class="vn" type="button" aria-label="Foto siguiente">→</button>`;
  const img = v.querySelector('img'); const set = () => { img.src = galeria[k].src.replace('-m.webp', '.webp'); img.alt = galeria[k].alt; };
  const cerrar = () => { v.remove(); document.documentElement.classList.remove('kit-lock'); removeEventListener('keydown', key); };
  const mover = (d) => { k = (k + d + galeria.length) % galeria.length; set(); };
  const key = e => { if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); };
  v.addEventListener('click', e => { if (e.target === v || e.target.closest('.vx')) cerrar(); if (e.target.closest('.vp')) mover(-1); if (e.target.closest('.vn')) mover(1); });
  let x0 = null; v.addEventListener('pointerdown', e => { x0 = e.clientX; }); v.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) mover(e.clientX < x0 ? 1 : -1); x0 = null; });
  addEventListener('keydown', key); set(); document.body.appendChild(v); document.documentElement.classList.add('kit-lock');
}
$$('.m-foto').forEach(b => b.addEventListener('click', () => visor(Number(b.dataset.lb))));

// ---------- cómo llegar ----------
$$('.sede-tabs button').forEach(b => b.addEventListener('click', () => {
  const s = b.dataset.sede;
  $$('.sede-tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  $$('[data-sede-info]').forEach(x => { x.hidden = x.dataset.sedeInfo !== s; });
  $$('[data-sede-mapa]').forEach(x => { x.hidden = x.dataset.sedeMapa !== s; });
  window.dispatchEvent(new Event('resize'));
}));

// píldora "Probá el panel del dueño": en el celu se esconde sobre el hero y el WOW
const pill = document.querySelector('.kit-demo-pill');
if (pill) {
  const vis = new Set();
  const ioP = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); pill.classList.toggle('esconder', mq.matches && vis.size > 0); }, { threshold: .05 });
  [$('.hero'), $('.objeto'), $('.tortas .pie-sec'), $('.regalo .cab')].forEach(x => x && ioP.observe(x));
  mq.addEventListener('change', () => pill.classList.toggle('esconder', mq.matches && vis.size > 0));
}

// anclas con desplazamiento suave
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('#menu')) return; const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); d.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });
