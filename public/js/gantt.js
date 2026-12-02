/* ==========================================================
   1. PAGE ET DONNÉES
   Récupère les éléments HTML et les projets (JSON dans la page).
   Format : [{ id, name, state, start:'YYYY-MM-DD', end:'YYYY-MM-DD',
               tasks:[{ id, name, state, start, end }] }]
   ========================================================== */
const root    = document.getElementById('gantt');        // conteneur du diagramme
const dataEl  = document.getElementById('gantt-data');   // balise contenant le JSON
const titleEl = document.getElementById('gantt-title');  // titre de la période
const todayEl = document.getElementById('gantt-today');  // "Aujourd'hui : ..."

const projects = JSON.parse(dataEl.textContent);


/* ==========================================================
   2. CONSTANTES
   Échelles de temps, états, formats de dates.
   ========================================================== */
const DAY = 864e5; // un jour en millisecondes

// months = mois affichés ; minDay = largeur minimale d'un jour (px)
const VIEWS = {
  month:    { months: 1, minDay: 36 },
  quarter:  { months: 3, minDay: 14 },
  semester: { months: 6, minDay: 7 },
  year:     { months: 12, minDay: 3 },
};

// état en base -> [classe CSS de la barre, libellé affiché]
const STATES = {
  // projets
  PLANNED:   ['planned',  'Planifié'],
  ACTIVE:    ['active',   'En cours'],
  COMPLETED: ['done',     'Terminé'],
  // tâches
  TODO:        ['planned',  'À faire'],
  IN_PROGRESS: ['active',   'En cours'],
  DONE:        ['done',     'Terminé'],
};

// Formats de dates en français
const fmtLong      = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); // 25 novembre 2026
const fmtShort     = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });                 // 25 nov.
const fmtMonth     = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });                 // novembre 2026
const fmtMonthOnly = new Intl.DateTimeFormat('fr-FR', { month: 'long' });                                  // novembre
const fmtMonthAbbr = new Intl.DateTimeFormat('fr-FR', { month: 'short' });                                 // nov.
const fmtWeekday   = new Intl.DateTimeFormat('fr-FR', { weekday: 'narrow' });                              // L, M, J...


/* ==========================================================
   3. OUTILS
   Petites fonctions réutilisées partout.
   ========================================================== */
// 'YYYY-MM-DD' -> Date (construite à la main pour éviter les décalages de fuseau)
const parse = (s) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

// Nombre de jours entre deux dates
const diff = (a, b) => Math.round((a - b) / DAY);

// Date + n jours
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

// 1er jour du mois situé n mois après `date`
const addMonths = (date, n) => new Date(date.getFullYear(), date.getMonth() + n, 1);

// Samedi ou dimanche ?
const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6;

// Échappe le HTML (protège contre l'injection de code via les noms)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


/* ==========================================================
   4. ÉTAT
   Ce qui change quand l'utilisateur clique.
   ========================================================== */
const today = new Date();
today.setHours(0, 0, 0, 0); // aujourd'hui à minuit

let view   = 'quarter';           // échelle courante
let cursor = addMonths(today, 0); // 1er jour du mois affiché
const expanded = new Set();       // ids (texte) des projets dépliés


/* ==========================================================
   5. GÉOMÉTRIE
   Calcule la période visible et les largeurs en pixels.
   ========================================================== */
function getGeometry() {
  const { months, minDay } = VIEWS[view];

  const start   = cursor;                    // 1er jour visible
  const end     = addMonths(start, months);  // 1er jour APRÈS la période
  const lastDay = addDays(end, -1);          // dernier jour visible
  const total   = diff(end, start);          // nombre de jours visibles

  const labelW = window.innerWidth < 640 ? 140 : 250;      // colonne des noms
  const avail  = Math.max(root.clientWidth - labelW, 0);   // place restante
  const dw     = Math.max(minDay, avail / total);          // largeur d'un jour
  const trackW = total * dw;                               // largeur de la frise

  return { months, start, end, lastDay, total, labelW, dw, trackW };
}


/* ==========================================================
   6. EN-TÊTE
   Titre, ligne des mois, ligne des jours / semaines.
   ========================================================== */
// Titre au-dessus du diagramme
function renderTitle({ months, start, lastDay }) {
  if (!titleEl) return;
  titleEl.textContent = (months === 1
    ? fmtMonth.format(start)
    : fmtMonthOnly.format(start) + ' ' + start.getFullYear() + ' - ' + fmtMonth.format(lastDay));
}

// Ligne des mois (largeur = nombre de jours du mois × largeur d'un jour)
function monthsHeader({ months, start, dw }) {
  let html = '';
  for (let m = 0; m < months; m++) {
    const ms = addMonths(start, m);
    const me = addMonths(start, m + 1);
    const w = diff(me, ms) * dw;
    const label = w < 110 ? fmtMonthAbbr.format(ms) : fmtMonth.format(ms); // nom court si la case est étroite
    html += `<div class="g-month" style="width:${w}px">${esc(label)}</div>`;
  }
  return html;
}

// Une case par jour (utilisé quand la place le permet)
function dayCells({ start, total, dw }) {
  let html = '';
  for (let i = 0; i < total; i++) {
    const d = addDays(start, i);
    const cls = (isWeekend(d) ? ' is-weekend' : '') + (diff(d, today) === 0 ? ' is-today' : '');
    html += `<div class="g-cell${cls}" style="width:${dw}px">` +
      `<small>${esc(fmtWeekday.format(d))}</small><span>${d.getDate()}</span></div>`;
  }
  return html;
}

// Une case par semaine (utilisé quand les jours sont trop étroits)
function weekCells({ start, total, dw }) {
  let html = '';
  let i = 0;
  while (i < total) {
    const d   = addDays(start, i);
    const len = Math.min(7 - ((d.getDay() + 6) % 7), total - i); // jours jusqu'à dimanche
    const w   = len * dw;
    const hasToday = today >= d && diff(today, d) < len;
    html += `<div class="g-cell g-cell--week${hasToday ? ' is-today' : ''}" style="width:${w}px">` +
      (w >= 18 ? `<span>${d.getDate()}</span>` : '') + `</div>`;
    i += len;
  }
  return html;
}

// Les deux lignes d'en-tête (mois + jours ou semaines)
function header(g) {
  const byDay = g.dw >= 30; // assez large pour afficher chaque jour
  return `<div class="g-hrow"><div class="g-corner" style="width:${g.labelW}px">Projet</div>${monthsHeader(g)}</div>` +
         `<div class="g-hrow"><div class="g-corner g-corner--sub" style="width:${g.labelW}px">${byDay ? 'Jours' : 'Semaines'}</div>` +
         `${byDay ? dayCells(g) : weekCells(g)}</div>`;
}


/* ==========================================================
   7. FOND DU DIAGRAMME
   Week-ends grisés, séparateurs de mois, ligne "aujourd'hui".
   ========================================================== */
function background({ months, start, total, labelW, dw, trackW }) {
  let inner = '';

  // Bandes de week-end (seulement si les jours sont assez larges)
  if (dw >= 6) {
    for (let i = 0; i < total; i++) {
      if (isWeekend(addDays(start, i))) {
        inner += `<div class="g-we" style="left:${i * dw}px;width:${dw}px"></div>`;
      }
    }
  }

  // Trait vertical au début de chaque mois
  for (let m = 0; m < months; m++) {
    inner += `<div class="g-mline" style="left:${diff(addMonths(start, m), start) * dw}px"></div>`;
  }

  // Quadrillage par jour en vue détaillée
  const cls = 'g-bg' + (dw >= 30 ? ' g-bg--days' : '');
  return `<div class="${cls}" style="left:${labelW}px;width:${trackW}px;background-size:${dw}px 100%">${inner}</div>`;
}

// Ligne verticale "aujourd'hui" (seulement si aujourd'hui est visible)
function todayLine({ start, end, labelW, dw }) {
  if (today < start || today >= end) return '';
  return `<div class="g-today" style="left:${labelW + (diff(today, start) + 0.5) * dw}px"></div>`;
}


/* ==========================================================
   8. BARRES
   Dessine la barre d'un projet ou d'une tâche.
   ========================================================== */
function bar(item, href, g) {
  if (!item.start || !item.end) return ''; // pas de dates : pas de barre

  const s = parse(item.start);
  const e = parse(item.end);

  // On rogne la barre à la période visible
  const vs = s < g.start   ? g.start   : s;
  const ve = e > g.lastDay ? g.lastDay : e;
  if (ve < vs) return ''; // entièrement hors période

  const [cls, stateLabel] = STATES[item.state] || STATES.PLANNED;
  const late = e < today && cls !== 'done' && cls !== 'archived'; // fin dépassée et non terminé

  const left  = diff(vs, g.start) * g.dw;
  const width = (diff(ve, vs) + 1) * g.dw; // +1 : le dernier jour est inclus

  const range = fmtShort.format(s) + ' – ' + fmtShort.format(e);
  const title = `${item.name} · ${stateLabel}${late ? ' (en retard)' : ''} · ${fmtLong.format(s)} → ${fmtLong.format(e)}`;

  const classes = `g-bar g-bar--${cls}` +
    (late ? ' is-late' : '') +
    (s < g.start   ? ' clip-l' : '') +  // coupée à gauche
    (e > g.lastDay ? ' clip-r' : '');   // coupée à droite

  return `<a class="${classes}" href="${esc(href)}" style="left:${left}px;width:${width}px" title="${esc(title)}">` +
    `${width > 120 ? esc(range) : ''}</a>`;
}


/* ==========================================================
   9. LIGNES
   Une ligne = nom à gauche + barre à droite.
   ========================================================== */
function row({ child, label, barHtml }, { labelW, trackW }) {
  return `<div class="g-row${child ? ' g-row--child' : ''}">` +
    `<div class="g-label" style="width:${labelW}px">${label}</div>` +
    `<div class="g-track" style="width:${trackW}px">${barHtml}</div></div>`;
}

// Toutes les lignes : chaque projet, puis ses tâches s'il est déplié
function rows(g) {
  let html = '';

  projects.forEach((p) => {
    const tasks = p.tasks || [];
    const open  = expanded.has(String(p.id));

    // Bouton chevron (ou espaceur s'il n'y a pas de tâches, pour garder l'alignement)
    const toggle = tasks.length
      ? `<button class="g-toggle" data-toggle="${esc(p.id)}" aria-expanded="${open}" ` +
        `aria-label="${open ? 'Masquer' : 'Afficher'} les tâches de ${esc(p.name)}"></button>`
      : '<span class="g-spacer"></span>';

    html += row({
      child: false,
      label: toggle + `<a href="/projets/${esc(p.id)}">${esc(p.name)}</a>`,
      barHtml: bar(p, `/projets/${p.id}`, g),
    }, g);

    if (open) {
      tasks.forEach((t) => {
        html += row({
          child: true,
          label: `<a href="/projets/${esc(p.id)}/taches/${esc(t.id)}">${esc(t.name)}</a>`,
          barHtml: bar(t, `/projets/${p.id}/taches/${t.id}`, g),
        }, g);
      });
    }
  });

  return html;
}


/* ==========================================================
   10. RENDU
   Assemble tout et met à jour la page.
   ========================================================== */
function render() {
  const g = getGeometry();

  renderTitle(g);

  root.innerHTML =
    `<div class="gantt" style="width:${g.labelW + g.trackW}px">` +
      header(g) +
      `<div class="g-body">${background(g)}${rows(g)}${todayLine(g)}</div>` +
    `</div>`;

  // Met en évidence le bouton d'échelle actif
  document.querySelectorAll('[data-view]').forEach((b) =>
    b.setAttribute('aria-pressed', b.dataset.view === view));
}


/* ==========================================================
   11. INTERACTIONS
   Boutons précédent / suivant / aujourd'hui, échelle,
   dépliage des projets, redimensionnement.
   ========================================================== */
// Précédent / Suivant / Aujourd'hui
document.querySelectorAll('[data-action]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const step = VIEWS[view].months; // on avance du nombre de mois de l'échelle
    const action = btn.dataset.action;

    if (action === 'prev')  cursor = addMonths(cursor, -step);
    if (action === 'next')  cursor = addMonths(cursor, step);
    if (action === 'today') cursor = addMonths(today, 0);

    render();
  }));

// Changement d'échelle (mois / trimestre / semestre)
document.querySelectorAll('[data-view]').forEach((btn) =>
  btn.addEventListener('click', () => {
    view = btn.dataset.view;
    render();
  }));

// Déplier / replier un projet.
// L'écouteur est sur `root` car render() recrée les boutons à chaque fois.
root.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-toggle]');
  if (!btn) return;

  const id = btn.dataset.toggle;
  expanded.has(id) ? expanded.delete(id) : expanded.add(id);
  render();
});

// Redimensionnement : recalcule les largeurs
window.addEventListener('resize', render);


/* ==========================================================
   12. DÉMARRAGE
   ========================================================== */
if (todayEl) todayEl.textContent = "Aujourd'hui : " + fmtLong.format(today);
render();