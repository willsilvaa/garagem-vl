// =====================================================================
// GARAGEM VL v2 — 4 Mundos Imersivos Contínuos + Paralaxe + Interações
// Ordem: Barbearia · Fisioterapia · Estúdio · Lanchonete
// =====================================================================

const PAGES = ['barbearia', 'fisioterapia', 'estudio', 'lanchonete'];
const PAGE_META = {
  barbearia: {
    title: 'Garagem Barbearia VL — Estilo & Ritual',
    desc: 'Barbearia para todos os estilos em Vila dos Cabanos, Barcarena/PA. Seg a Sáb, 09h às 21h.',
    theme: '#100E17',
    cta: { label: 'Agendar', anchor: '#agendar-barbearia' },
  },
  fisioterapia: {
    title: 'Elislayny Santos — Fisioterapeuta',
    desc: 'Consultório de fisioterapia de Elislayny Santos em Vila dos Cabanos, Barcarena/PA. Agendamento e valores a confirmar.',
    theme: '#FFECE6',
    cta: { label: 'Avaliação', anchor: '#agendar-fisioterapia' },
  },
  estudio: {
    title: 'Garagem Estúdio Automotivo VL — Brilho & Estética',
    desc: 'Lava-jato e estética automotiva na Av. Cônego Jerônimo Pimentel, lote 29, em frente à Interfit.',
    theme: '#0B0D13',
    cta: { label: 'Orçamento', anchor: '#agendar-estudio' },
  },
  lanchonete: {
    title: 'Garagem Lanchonete VL — Sabor Artesanal',
    desc: 'Lanchonete em Vila dos Cabanos, Barcarena/PA. Cardápio, horário e WhatsApp a confirmar.',
    theme: '#16100D',
    cta: { label: 'Cardápio', anchor: '#cardapio-lanchonete' },
  },
};

const body = document.body;
const header = document.getElementById('site-header');
const track = document.getElementById('carousel-track');
const viewport = document.getElementById('topo');
const tabs = [...document.querySelectorAll('.switcher__tab')];
const headerCta = document.getElementById('header-action-cta');
const headerCtaLabel = document.getElementById('header-cta-label');
const metaDesc = document.querySelector('meta[name="description"]');
const metaTheme = document.getElementById('meta-theme-color');
const toastEl = document.getElementById('toast');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let toastTimer = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

function syncHeight(active = body.getAttribute('data-active')) {
  const panel = document.getElementById(`panel-${active}`);
  if (panel && track) {
    requestAnimationFrame(() => {
      track.style.height = `${panel.scrollHeight}px`;
    });
  }
}

function revealVisibleSections(active) {
  const panel = document.getElementById(`panel-${active}`);
  if (!panel) return;
  panel.querySelectorAll('.reveal').forEach((sec) => sec.classList.add('is-revealed'));
}

function setActivePage(page, { scrollTop = false, updateHash = true } = {}) {
  const next = PAGES.includes(page) ? page : 'barbearia';
  body.setAttribute('data-active', next);

  tabs.forEach((tab) => {
    const selected = tab.dataset.target === next;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  const meta = PAGE_META[next];
  if (meta) {
    document.title = meta.title;
    if (metaDesc) metaDesc.setAttribute('content', meta.desc);
    if (metaTheme) metaTheme.setAttribute('content', meta.theme);
    if (headerCta && headerCtaLabel) {
      headerCtaLabel.textContent = meta.cta.label;
      headerCta.dataset.scrollAnchor = meta.cta.anchor;
    }
  }

  syncHeight(next);
  revealVisibleSections(next);
  updateParallax();
  if (updateHash && location.hash !== `#${next}`) history.replaceState(null, '', `#${next}`);
  if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => setActivePage(tab.dataset.target, { scrollTop: true }));
  tab.addEventListener('keydown', (e) => {
    let idx = null;
    if (e.key === 'ArrowRight') idx = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') idx = (index - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') idx = 0;
    if (e.key === 'End') idx = tabs.length - 1;
    if (idx !== null) {
      e.preventDefault();
      tabs[idx].focus();
      setActivePage(tabs[idx].dataset.target, { scrollTop: true });
    }
  });
});

document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => setActivePage(btn.dataset.goto, { scrollTop: true }));
});
headerCta?.addEventListener('click', () => {
  const sel = headerCta.dataset.scrollAnchor;
  if (sel) document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });
});
document.querySelectorAll('[data-scroll-top]').forEach((el) => {
  el.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
});

// =====================================================================
// PARALAXE SUAVE & HEADER GLASS AO ROLAR (respeitando reduced-motion)
// =====================================================================
let parallaxTicking = false;
function updateParallax() {
  parallaxTicking = false;
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 36);
  if (reduceMotion.matches) return;
  const active = body.getAttribute('data-active') || 'barbearia';
  const panel = document.getElementById(`panel-${active}`);
  if (!panel) return;
  const vh = window.innerHeight || 800;
  panel.querySelectorAll('[data-parallax]').forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > vh + 200) return;
    const factor = parseFloat(el.dataset.parallax || '0.14');
    const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
    const shift = Math.max(-72, Math.min(72, -centerOffset * factor));
    el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
  });
}
window.addEventListener('scroll', () => {
  if (!parallaxTicking) {
    parallaxTicking = true;
    requestAnimationFrame(updateParallax);
  }
}, { passive: true });

// Combo shortcuts
document.querySelectorAll('[data-select-combo]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const biz = btn.dataset.selectCombo;
    if (biz === 'barbearia') {
      const sel = document.getElementById('barb-service');
      if (sel) sel.value = 'Combo Barbearia + Estúdio (a confirmar)';
      updateBarbeariaBooking();
      document.getElementById('agendar-barbearia')?.scrollIntoView({ behavior: 'smooth' });
    } else if (biz === 'estudio') {
      const sel = document.getElementById('est-service');
      if (sel) sel.value = 'Combo Estúdio + Barbearia (a confirmar)';
      updateEstudioBooking();
      document.getElementById('agendar-estudio')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Copy message helper
document.querySelectorAll('[data-copy-from]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const target = document.getElementById(btn.dataset.copyFrom);
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      showToast('Mensagem copiada!');
    } catch {
      showToast('Selecione e copie o texto manualmente.');
    }
  });
});

// Shimmer cleanup
document.querySelectorAll('img.is-loading').forEach((img) => {
  const done = () => img.classList.remove('is-loading');
  if (img.complete) done();
  else {
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  }
});

// Scroll reveal suave
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-revealed'); obs.unobserve(en.target); } }),
    { threshold: 0.06 }
  );
  document.querySelectorAll('.section:not(.story-hero)').forEach((sec) => { sec.classList.add('reveal'); obs.observe(sec); });
}

// Swipe horizontal mobile
if (viewport && track) {
  let sx = 0, sy = 0, cx = 0, axis = null, dragging = false;
  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('input, select, textarea, iframe')) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; cx = sx; axis = null; dragging = true;
  }, { passive: true });
  viewport.addEventListener('touchmove', (e) => {
    if (!dragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (!axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      axis = Math.abs(dx) > Math.abs(dy) * 1.35 ? 'x' : 'y';
      if (axis === 'x') track.classList.add('is-dragging');
    }
    if (axis === 'y') return;
    cx = e.touches[0].clientX;
    const activeIdx = Math.max(0, PAGES.indexOf(body.getAttribute('data-active')));
    const raw = (dx / (viewport.clientWidth || 1)) * 25;
    const damp = (activeIdx === 0 && raw > 0) || (activeIdx === PAGES.length - 1 && raw < 0) ? raw * 0.25 : raw;
    track.style.transform = `translate3d(${-25 * activeIdx + damp}%, 0, 0)`;
  }, { passive: true });
  const end = () => {
    if (!dragging) return;
    dragging = false; track.classList.remove('is-dragging'); track.style.transform = '';
    if (axis === 'x') {
      const dx = cx - sx, th = Math.min(72, (viewport.clientWidth || 360) * 0.18);
      const idx = Math.max(0, PAGES.indexOf(body.getAttribute('data-active')));
      if (dx < -th && idx < PAGES.length - 1) setActivePage(PAGES[idx + 1], { scrollTop: true });
      else if (dx > th && idx > 0) setActivePage(PAGES[idx - 1], { scrollTop: true });
    }
    axis = null;
  };
  viewport.addEventListener('touchend', end, { passive: true });
  viewport.addEventListener('touchcancel', end, { passive: true });
}

// =====================================================================
// INTERATIVA 1 — Barbearia: Teste de Corte 100% local
// =====================================================================
const HAIR_STYLES = {
  fade: { label: 'Fade Clássico', svg: '<path d="M40 120 C42 42, 198 42, 200 120 C192 92, 178 72, 120 72 C62 72, 48 92, 40 120 Z" fill="#121017"/><path d="M42 118 L52 150 C54 134, 60 112, 62 96 Z M198 118 L188 150 C186 134, 180 112, 178 96 Z" fill="#3a3548" opacity="0.78"/>' },
  social: { label: 'Social', svg: '<path d="M36 128 C34 40, 206 38, 204 128 C184 92, 152 82, 108 88 C68 94, 48 112, 36 128 Z" fill="#19161f"/><path d="M62 84 C98 66, 156 64, 184 82" stroke="#534a5e" stroke-width="5" fill="none" stroke-linecap="round"/>' },
  undercut: { label: 'Undercut', svg: '<path d="M52 106 C48 24, 198 20, 192 102 C164 78, 86 80, 52 106 Z" fill="#121017"/><path d="M54 96 C96 58, 154 58, 188 86" stroke="#474154" stroke-width="6" fill="none" stroke-linecap="round"/>' },
  pompadour: { label: 'Pompadour', svg: '<path d="M42 116 C32 18, 176 -6, 202 88 C196 104, 186 108, 176 92 C142 64, 82 70, 56 104 Z" fill="#14111a"/><path d="M66 56 C112 24, 162 28, 184 62" stroke="#5b5163" stroke-width="6" fill="none" stroke-linecap="round"/>' },
  buzz: { label: 'Buzz Cut', svg: '<path d="M42 126 C44 52, 196 52, 198 126 C188 94, 164 78, 120 78 C76 78, 52 94, 42 126 Z" fill="#2c2838" opacity="0.72"/>' },
  barba: { label: 'Barba Alinhada', svg: '<path d="M46 154 C46 218, 82 240, 120 240 C158 240, 194 218, 194 154 L176 154 C172 198, 152 214, 120 214 C88 214, 68 198, 64 154 Z" fill="#14111a"/><path d="M88 184 C104 176, 136 176, 152 184 C140 192, 100 192, 88 184 Z" fill="#14111a"/>' },
};

const overlayWrap = document.getElementById('haircut-overlay-wrap');
const overlaySvg = document.getElementById('haircut-overlay-svg');
const hairCompare = document.getElementById('haircut-compare');
const hairAfter = document.getElementById('haircut-after-layer');
const hairDivider = document.getElementById('haircut-divider');
const hairY = document.getElementById('haircut-y');
const hairScale = document.getElementById('haircut-scale');
const hairOpacity = document.getElementById('haircut-opacity');
const hairUpload = document.getElementById('haircut-upload');
const hairWaCta = document.getElementById('haircut-wa-cta');

function updateHaircutTransform() {
  if (!overlayWrap) return;
  overlayWrap.style.transform = `translate(-50%, ${Number(hairY?.value || 0)}px) scale(${Number(hairScale?.value || 100) / 100})`;
  overlayWrap.style.opacity = String(Number(hairOpacity?.value || 90) / 100);
}
function setHairStyle(key) {
  const st = HAIR_STYLES[key] || HAIR_STYLES.fade;
  if (overlaySvg) overlaySvg.innerHTML = st.svg;
  document.querySelectorAll('#style-catalog .style-chip').forEach((c) => {
    const sel = c.dataset.style === key;
    c.classList.toggle('is-selected', sel);
    c.setAttribute('aria-pressed', String(sel));
  });
  if (hairWaCta) {
    hairWaCta.href = `https://wa.me/5591985656870?text=${encodeURIComponent(`Olá! Testei o estilo ${st.label} no site e gostaria de agendar na Garagem Barbearia VL.`)}`;
  }
  updateHaircutTransform();
}
setHairStyle('fade');
document.querySelectorAll('#style-catalog .style-chip').forEach((c) => c.addEventListener('click', () => setHairStyle(c.dataset.style)));
[hairY, hairScale, hairOpacity].forEach((el) => el?.addEventListener('input', updateHaircutTransform));
hairCompare?.addEventListener('input', () => {
  const pct = Number(hairCompare.value);
  if (hairAfter) hairAfter.style.clipPath = `inset(0 0 0 ${pct}%)`;
  if (hairDivider) hairDivider.style.left = `${pct}%`;
});
let currentPhotoUrl = null;
hairUpload?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (currentPhotoUrl) URL.revokeObjectURL(currentPhotoUrl);
  currentPhotoUrl = URL.createObjectURL(file);
  ['haircut-photo-before', 'haircut-photo-after'].forEach((id) => {
    const img = document.getElementById(id);
    if (img) { img.src = currentPhotoUrl; img.hidden = false; }
  });
  ['haircut-silhouette-before', 'haircut-silhouette-after'].forEach((id) => {
    const svg = document.getElementById(id);
    if (svg) svg.style.display = 'none';
  });
  showToast('Foto carregada localmente (não sai do aparelho).');
});
document.getElementById('haircut-reset-photo')?.addEventListener('click', () => {
  if (currentPhotoUrl) { URL.revokeObjectURL(currentPhotoUrl); currentPhotoUrl = null; }
  ['haircut-photo-before', 'haircut-photo-after'].forEach((id) => {
    const img = document.getElementById(id);
    if (img) { img.removeAttribute('src'); img.hidden = true; }
  });
  ['haircut-silhouette-before', 'haircut-silhouette-after'].forEach((id) => {
    const svg = document.getElementById(id);
    if (svg) svg.style.display = 'block';
  });
  if (hairUpload) hairUpload.value = '';
});

// =====================================================================
// INTERATIVA 2 — Fisioterapia: Mapa Corporal
// =====================================================================
const BODY_REGIONS = {
  cervical: { title: 'Cabeça e pescoço (Cervical)', desc: 'Área frequentemente avaliada em casos de tensão muscular, postura e mobilidade cervical.', items: ['Avaliação postural — a confirmar', 'Terapia manual cervical — a confirmar', 'Orientações de alongamento — a confirmar'] },
  ombros: { title: 'Ombros', desc: 'Região ligada à amplitude de movimento, esforço repetitivo e estabilidade escapular.', items: ['Avaliação funcional de ombro — a confirmar', 'Liberação miofascial — a confirmar', 'Fortalecimento orientado — a confirmar'] },
  coluna: { title: 'Coluna e lombar', desc: 'Suporte central do corpo, comum em desconfortos posturais e sobrecarga diária.', items: ['Avaliação da coluna — a confirmar', 'Fisioterapia ortopédica — a confirmar', 'Exercícios de estabilização — a confirmar'] },
  bracos: { title: 'Braços, cotovelos e punhos', desc: 'Cuidado voltado à função articular e prevenção de sobrecargas do dia a dia.', items: ['Avaliação de membros superiores — a confirmar', 'Terapia manual — a confirmar', 'Reabilitação funcional — a confirmar'] },
  quadril: { title: 'Quadril', desc: 'Articulação essencial para marcha, equilíbrio e mobilidade global.', items: ['Avaliação de mobilidade — a confirmar', 'Reabilitação — a confirmar', 'Controle motor — a confirmar'] },
  joelhos: { title: 'Joelhos', desc: 'Acompanhamento focado em estabilidade, dor ao movimento e retorno às atividades.', items: ['Avaliação articular — a confirmar', 'Fisioterapia ortopédica — a confirmar', 'Fortalecimento progressivo — a confirmar'] },
  tornozelos: { title: 'Tornozelos e pés', desc: 'Base de apoio corporal, avaliada em entorses, pisada e recuperação de marcha.', items: ['Avaliação de apoio e marcha — a confirmar', 'Reabilitação funcional — a confirmar', 'Treino proprioceptivo — a confirmar'] },
};
let selectedBodyRegion = 'cervical';
document.querySelectorAll('.hotspot--fisio').forEach((btn) => {
  btn.setAttribute('aria-pressed', String(btn.classList.contains('is-selected')));
  btn.addEventListener('click', () => {
    const data = BODY_REGIONS[btn.dataset.region];
    if (!data) return;
    selectedBodyRegion = btn.dataset.region;
    document.querySelectorAll('.hotspot--fisio').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-selected', sel);
      b.setAttribute('aria-pressed', String(sel));
    });
    document.getElementById('body-region-title').textContent = data.title;
    document.getElementById('body-region-desc').textContent = data.desc;
    document.getElementById('body-region-list').innerHTML = data.items.map((it) => `<li>${it}</li>`).join('');
    updateFisioBooking();
    syncHeight('fisioterapia');
  });
});

// =====================================================================
// INTERATIVA 3 — Estúdio: Carro clicável + Porte + Antes/Depois
// =====================================================================
const CAR_PARTS = {
  pintura: 'Pintura e capô — Enceramento / revitalização (a confirmar)',
  vidros: 'Vidros — Limpeza e cristalização (a confirmar)',
  farois: 'Faróis — Revitalização de lentes (a confirmar)',
  rodas: 'Rodas e pneus — Limpeza detalhada e proteção (a confirmar)',
  interior: 'Interior — Higienização de bancos e painel (a confirmar)',
  traseira: 'Porta-malas e traseira — Acabamento detalhado (a confirmar)',
};
const selectedParts = new Set(['pintura']);
let selectedVehicleSize = 'Hatch';
function renderCarPackage() {
  const list = document.getElementById('car-package-list');
  const count = document.getElementById('car-package-count');
  const wa = document.getElementById('car-wa-cta');
  document.querySelectorAll('.hotspot--car').forEach((b) => {
    const sel = selectedParts.has(b.dataset.part);
    b.classList.toggle('is-selected', sel);
    b.setAttribute('aria-pressed', String(sel));
  });
  document.querySelectorAll('#vehicle-size-chips .style-chip').forEach((b) => {
    const sel = b.dataset.size === selectedVehicleSize;
    b.classList.toggle('is-selected', sel);
    b.setAttribute('aria-pressed', String(sel));
  });
  if (list) {
    list.innerHTML = selectedParts.size
      ? [...selectedParts].map((k) => `<li><span>${CAR_PARTS[k]}</span></li>`).join('')
      : '<li><span>Nenhum item selecionado ainda — clique nas partes do carro.</span></li>';
  }
  if (count) count.textContent = String(selectedParts.size);
  if (wa) {
    const names = [...selectedParts].map((k) => CAR_PARTS[k].split(' — ')[0]).join(', ');
    const msg = names
      ? `Olá! Montei um pacote no site (${selectedVehicleSize}: ${names}) e gostaria de confirmar valores e horário no Garagem Estúdio Automotivo VL.`
      : `Olá! Gostaria de consultar pacotes para ${selectedVehicleSize} no Garagem Estúdio Automotivo VL.`;
    wa.href = `https://wa.me/5591984179361?text=${encodeURIComponent(msg)}`;
  }
  updateEstudioBooking();
  syncHeight('estudio');
}
document.querySelectorAll('#vehicle-size-chips .style-chip').forEach((btn) => {
  btn.addEventListener('click', () => { selectedVehicleSize = btn.dataset.size || 'Hatch'; renderCarPackage(); });
});
document.querySelectorAll('.hotspot--car').forEach((btn) => {
  btn.addEventListener('click', () => {
    const part = btn.dataset.part;
    if (selectedParts.has(part)) selectedParts.delete(part); else selectedParts.add(part);
    renderCarPackage();
  });
});
document.getElementById('car-clear-btn')?.addEventListener('click', () => { selectedParts.clear(); renderCarPackage(); });
const carCompare = document.getElementById('car-compare');
const carClean = document.getElementById('car-clean-layer');
const carDivider = document.getElementById('car-divider');
carCompare?.addEventListener('input', () => {
  const pct = Number(carCompare.value);
  if (carClean) carClean.style.clipPath = `inset(0 0 0 ${pct}%)`;
  if (carDivider) carDivider.style.left = `${pct}%`;
});

// =====================================================================
// INTERATIVA 4 — Lanchonete: Cardápio filtrável + Monte seu Lanche
// =====================================================================
const ING_LABELS = { carne: 'Hambúrguer', queijo: 'Queijo', bacon: 'Bacon', alface: 'Alface', tomate: 'Tomate', cebola: 'Cebola', molho: 'Molho especial' };
const BUN_LABELS = { brioche: 'Pão Brioche', gergelim: 'Pão com Gergelim', australiano: 'Pão Australiano' };
let selectedBun = 'brioche';
let selectedIngs = new Set(['carne', 'queijo', 'alface', 'tomate', 'molho']);

function getBurgerText() {
  const order = ['molho', 'cebola', 'tomate', 'alface', 'bacon', 'queijo', 'carne'].filter((i) => selectedIngs.has(i));
  return `${BUN_LABELS[selectedBun]} + ${order.length ? order.map((k) => ING_LABELS[k]).join(', ') : 'apenas o pão'}`;
}
function renderBurger() {
  const stack = document.getElementById('burger-stack');
  const summary = document.getElementById('burger-summary');
  const count = document.getElementById('burger-count');
  const order = ['molho', 'cebola', 'tomate', 'alface', 'bacon', 'queijo', 'carne'].filter((i) => selectedIngs.has(i));
  if (stack) {
    stack.innerHTML = [
      `<div class="burger-layer b-bun-top ${selectedBun !== 'brioche' ? `b-bun-top--${selectedBun}` : ''}">${BUN_LABELS[selectedBun]}</div>`,
      ...order.map((k) => `<div class="burger-layer b-${k}">${ING_LABELS[k]}</div>`),
      `<div class="burger-layer b-bun-bottom ${selectedBun === 'australiano' ? 'b-bun-bottom--australiano' : ''}">Base</div>`,
    ].join('');
  }
  if (summary) summary.textContent = `${getBurgerText()}.`;
  if (count) count.textContent = String(order.length + 2);
  document.querySelectorAll('#burger-buns .style-chip').forEach((b) => {
    const sel = b.dataset.bun === selectedBun;
    b.classList.toggle('is-selected', sel); b.setAttribute('aria-pressed', String(sel));
  });
  document.querySelectorAll('#burger-ingredients .style-chip').forEach((b) => {
    const sel = selectedIngs.has(b.dataset.ing);
    b.classList.toggle('is-selected', sel); b.setAttribute('aria-pressed', String(sel));
  });
  updateLanchoneteBooking();
  syncHeight('lanchonete');
}
document.querySelectorAll('#burger-buns .style-chip').forEach((b) => b.addEventListener('click', () => { selectedBun = b.dataset.bun; renderBurger(); }));
document.querySelectorAll('#burger-ingredients .style-chip').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.ing;
  if (selectedIngs.has(k)) selectedIngs.delete(k); else selectedIngs.add(k);
  renderBurger();
}));
document.getElementById('burger-reset')?.addEventListener('click', () => {
  selectedBun = 'brioche'; selectedIngs = new Set(['carne', 'queijo', 'alface', 'tomate', 'molho']); renderBurger();
});

document.querySelectorAll('#menu-filter-bar [data-menu-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.menuFilter || 'todos';
    document.querySelectorAll('#menu-filter-bar [data-menu-filter]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-selected', sel);
      b.setAttribute('aria-pressed', String(sel));
    });
    document.querySelectorAll('#menu-grid [data-menu-cat]').forEach((item) => {
      item.hidden = filter !== 'todos' && item.dataset.menuCat !== filter;
    });
    syncHeight('lanchonete');
  });
});

// =====================================================================
// FLUXOS DE AGENDAMENTO / PEDIDO
// =====================================================================
const fmtDate = (v) => (v ? v.split('-').reverse().join('/') : 'a confirmar');

function updateBarbeariaBooking() {
  const svc = document.getElementById('barb-service')?.value || 'Corte';
  const name = document.getElementById('barb-name')?.value.trim();
  const date = fmtDate(document.getElementById('barb-date')?.value);
  const period = document.getElementById('barb-period')?.value || 'a confirmar';
  const msg = `Olá!${name ? ` Meu nome é ${name}.` : ''} Gostaria de agendar na Garagem Barbearia VL:\n• Serviço: ${svc}\n• Dia: ${date}\n• Turno: ${period}\n(Valores e horário exato a confirmar.)`;
  const prev = document.getElementById('barb-preview');
  const send = document.getElementById('barb-wa-send');
  if (prev) prev.textContent = msg;
  if (send) send.href = `https://wa.me/5591985656870?text=${encodeURIComponent(msg)}`;
}
function updateFisioBooking() {
  const svc = document.getElementById('fisio-service')?.value || 'Avaliação inicial (a confirmar)';
  const name = document.getElementById('fisio-name')?.value.trim();
  const date = fmtDate(document.getElementById('fisio-date')?.value);
  const period = document.getElementById('fisio-period')?.value || 'a confirmar';
  const region = BODY_REGIONS[selectedBodyRegion]?.title || 'a confirmar';
  const msg = `Olá!${name ? ` Meu nome é ${name}.` : ''} Gostaria de consultar disponibilidade com Elislayny Santos Fisioterapeuta:\n• Atendimento: ${svc}\n• Região de interesse: ${region}\n• Dia: ${date}\n• Turno: ${period}\n(WhatsApp oficial, horário e valor a confirmar.)`;
  const prev = document.getElementById('fisio-preview');
  if (prev) prev.textContent = msg;
}
function updateEstudioBooking() {
  const svc = document.getElementById('est-service')?.value || 'Pacote personalizado do carro';
  const name = document.getElementById('est-name')?.value.trim();
  const date = fmtDate(document.getElementById('est-date')?.value);
  const period = document.getElementById('est-period')?.value || 'a confirmar';
  const parts = selectedParts.size ? [...selectedParts].map((k) => CAR_PARTS[k].split(' — ')[0]).join(', ') : 'a definir';
  const msg = `Olá!${name ? ` Meu nome é ${name}.` : ''} Gostaria de orçamento no Garagem Estúdio Automotivo VL:\n• Modalidade: ${svc}\n• Veículo: ${selectedVehicleSize} (porte a confirmar)\n• Partes selecionadas: ${parts}\n• Dia: ${date}\n• Turno: ${period}\n(Horário oficial e valores a confirmar.)`;
  const prev = document.getElementById('est-preview');
  const send = document.getElementById('est-wa-send');
  if (prev) prev.textContent = msg;
  if (send) send.href = `https://wa.me/5591984179361?text=${encodeURIComponent(msg)}`;
}
function updateLanchoneteBooking() {
  const name = document.getElementById('lanch-name')?.value.trim();
  const mode = document.getElementById('lanch-mode')?.value || 'a confirmar';
  const notes = document.getElementById('lanch-notes')?.value.trim();
  const msg = `Olá!${name ? ` Meu nome é ${name}.` : ''} Pedido montado na Garagem Lanchonete VL:\n• Lanche: ${getBurgerText()}\n• Forma: ${mode}${notes ? `\n• Obs.: ${notes}` : ''}\n(WhatsApp oficial, disponibilidade e preço a confirmar.)`;
  const prev = document.getElementById('lanch-preview');
  if (prev) prev.textContent = msg;
}

['barb-service', 'barb-name', 'barb-date', 'barb-period'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateBarbeariaBooking));
['fisio-service', 'fisio-name', 'fisio-date', 'fisio-period'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateFisioBooking));
['est-service', 'est-name', 'est-date', 'est-period'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateEstudioBooking));
['lanch-name', 'lanch-mode', 'lanch-notes'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateLanchoneteBooking));

updateBarbeariaBooking();
updateFisioBooking();
renderCarPackage();
renderBurger();

// =====================================================================
// MODAIS LEGAIS & BANNER DE COOKIES
// =====================================================================
const LEGAL_CONTENT = {
  privacidade: {
    title: 'Política de Privacidade',
    html: '<p>Esta versão não coleta dados pessoais em servidores próprios. No Teste de Corte da Barbearia, a foto selecionada é processada exclusivamente na memória do navegador e não sai do aparelho.</p><p>Ao clicar em links externos (WhatsApp, Instagram ou Google Maps), aplicam-se as políticas das respectivas plataformas. Razão social, CNPJ e canal de privacidade: <strong>a confirmar</strong>.</p>',
  },
  cookies: {
    title: 'Política de Cookies',
    html: '<p>Utilizamos apenas armazenamento local essencial (<code>localStorage</code>) para registrar sua escolha no banner de cookies. Não há cookies publicitários ou rastreadores ativos.</p><p>O mapa incorporado do Google Maps segue as políticas de cookies do Google.</p>',
  },
  termos: {
    title: 'Termos de Uso',
    html: '<p>Valores, horários não confirmados, cardápio, especialidades e condições de combo marcados como <strong>“a confirmar”</strong> dependem de validação final.</p><p>Simulações visuais (Teste de Corte, Mapa Corporal, Montador de Pacote e Monte seu Lanche) são demonstrativas. Razão social / CNPJ: <strong>a confirmar</strong>.</p>',
  },
  lgpd: {
    title: 'LGPD — Lei Geral de Proteção de Dados',
    html: '<p>Em conformidade com a Lei nº 13.709/2018 (LGPD), nenhum dado sensível é armazenado nesta página. A interação no mapa corporal da Fisioterapia ocorre somente na sessão local do navegador.</p><p>Razão social, CNPJ e canal do titular de dados: <strong>a confirmar</strong>.</p>',
  },
};
const legalModal = document.getElementById('legal-modal');
const legalTitle = document.getElementById('legal-modal-title');
const legalBody = document.getElementById('legal-modal-body');
document.querySelectorAll('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const info = LEGAL_CONTENT[btn.dataset.legal];
    if (!info || !legalModal) return;
    legalTitle.textContent = info.title;
    legalBody.innerHTML = info.html;
    if (typeof legalModal.showModal === 'function') legalModal.showModal();
  });
});
['legal-modal-close', 'legal-modal-ok'].forEach((id) => document.getElementById(id)?.addEventListener('click', () => legalModal?.close()));
legalModal?.addEventListener('click', (e) => {
  const r = legalModal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) legalModal.close();
});

const cookieBanner = document.getElementById('cookie-banner');
try { if (cookieBanner && !localStorage.getItem('gvl_cookie_pref')) cookieBanner.hidden = false; } catch { if (cookieBanner) cookieBanner.hidden = false; }
const saveCookie = (val) => { try { localStorage.setItem('gvl_cookie_pref', val); } catch {} if (cookieBanner) cookieBanner.hidden = true; showToast('Preferência de cookies salva.'); };
document.getElementById('cookie-essential')?.addEventListener('click', () => saveCookie('essential'));
document.getElementById('cookie-accept')?.addEventListener('click', () => saveCookie('accepted'));

// Recalcula altura do carrossel ao abrir/fechar qualquer FAQ (<details>)
document.addEventListener('toggle', (e) => {
  if (e.target && e.target.matches && e.target.matches('.faq-item')) syncHeight();
}, true);

window.addEventListener('resize', () => { syncHeight(); updateParallax(); });
window.addEventListener('hashchange', () => { const h = location.hash.replace('#', ''); if (PAGES.includes(h)) setActivePage(h, { updateHash: false }); });
const initHash = location.hash.replace('#', '');
setActivePage(PAGES.includes(initHash) ? initHash : 'barbearia', { updateHash: false });
document.fonts?.ready.then(() => syncHeight());
