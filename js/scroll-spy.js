// Marca no menu (desktop e celular) a seção que está na tela, nas páginas de rolagem única.
// Usa aria-current="page", que é o que os estilos das prévias destacam.
// Se um menu não tiver link para a seção atual (ex.: contato só no menu do celular),
// ele mantém marcada a última seção dele que já passou.
(() => {
  'use strict';
  const navs = [...document.querySelectorAll('header nav')]
    .map(nav => [...nav.querySelectorAll('a[href^="#"]')])
    .filter(list => list.length);
  if (!navs.length) return;
  const byId = id => document.getElementById(id);
  const sections = [...new Set(navs.flat().map(a => a.getAttribute('href').slice(1)))]
    .map(byId).filter(Boolean)
    .sort((a, b) => a.offsetTop - b.offsetTop);
  if (!sections.length) return;
  const order = new Map(sections.map((s, i) => [s.id, i]));

  function mark(activeId) {
    const activeIndex = order.get(activeId) ?? 0;
    navs.forEach(links => {
      // Link deste menu cuja seção é a mais próxima, sem passar da seção ativa.
      let best = null, bestIndex = -1;
      links.forEach(a => {
        const i = order.get(a.getAttribute('href').slice(1));
        if (i !== undefined && i <= activeIndex && i > bestIndex) { best = a; bestIndex = i; }
      });
      links.forEach(a => a === best ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    });
  }

  function update() {
    const line = window.innerHeight * 0.35;
    let active = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) active = s;
    const doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) active = sections[sections.length - 1];
    mark(active.id);
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  addEventListener('resize', update);
  // Ao clicar, marca na hora (a rolagem suave confirma depois).
  navs.flat().forEach(a => a.addEventListener('click', () => mark(a.getAttribute('href').slice(1))));
  update();
})();
