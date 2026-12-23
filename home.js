{
  const root = document.documentElement;
  const all = (s, from = document) => [...from.querySelectorAll(s)];

  // Lo scorrimento morbido vale solo per i clic nella pagina: attivo già all'apertura
  // fermerebbe in cima chi arriva con un link a una sezione.
  document.addEventListener('click', e => {
    if (e.target.closest('a[href^="#"]')) root.classList.add('smooth');
  });

  // La lingua scelta si ricorda: le pagine italiane rimandano a quelle inglesi.
  const keepLang = lang => { try { localStorage.setItem('unwrap-lang', lang); } catch (e) {} };
  if (root.lang === 'en') keepLang('en');
  all('[data-set-lang]').forEach(a => a.addEventListener('click', () => keepLang(a.dataset.setLang)));

  // Un link alle istruzioni (per esempio download.html#windows-it) le apre.
  const openTarget = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el?.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'center' }); }
  };
  openTarget();
  addEventListener('hashchange', openTarget);

  // Tema chiaro / scuro: stessa chiave del sito attuale.
  const themeButton = document.getElementById('theme');
  themeButton?.addEventListener('click', () => {
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('unwrap-theme', root.dataset.theme); } catch (e) {}
  });

  // Il menu del telefono si chiude dopo la scelta.
  const menu = document.querySelector('.menu');
  menu?.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });

  // La stessa fattura di esempio serve in più punti della pagina.
  const invoice = document.getElementById('invoice');
  if (invoice) all('[data-invoice]').forEach(el => el.append(invoice.content.cloneNode(true)));

  // Schede della finestra.
  const tabs = all('[role=tab]');
  const title = document.getElementById('win-title');
  const sub = document.getElementById('win-sub');
  const tool = document.getElementById('win-tool');
  const pick = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    title.textContent = tab.textContent;
    sub.textContent = tab.dataset.sub;
    tool.textContent = tab.dataset.tool;
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next);
      next.focus();
    });
  });

  // Confronto XML / fattura.
  const range = document.getElementById('cmp');
  range?.addEventListener('input', () => range.parentElement.style.setProperty('--x', range.value + '%'));

  // Carosello.
  const rail = document.getElementById('rail');
  all('[data-go]').forEach(b => b.addEventListener('click', () => {
    rail.scrollBy({ left: b.dataset.go * (rail.firstElementChild.offsetWidth + 22), behavior: 'smooth' });
  }));

  // Sul telefono ogni cella delle tabelle porta con sé il titolo della colonna.
  all('.stack').forEach(table => {
    const heads = all('th', table).map(th => th.textContent);
    all('tbody tr', table).forEach(tr => [...tr.cells].forEach((td, i) => { td.dataset.l = heads[i]; }));
  });
}
