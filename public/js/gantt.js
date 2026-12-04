/* ==========================================================
   1. ÉLÉMENTS DE LA PAGE ET DONNÉES
   Format d'un projet :
   { id, name, state: 'planned' | 'active' | 'done',
     start: 'AAAA-MM-JJ', end: 'AAAA-MM-JJ' }
   ========================================================== */
const root = document.getElementById('gantt');            // conteneur du diagramme
const dataElement = document.getElementById('gantt-data'); // balise qui contient le JSON
const titleElement = document.getElementById('gantt-title');
const todayElement = document.getElementById('gantt-today');

const projects = JSON.parse(dataElement.textContent);

// accepte les noms start / end / state ou ceux de la base de données
for (const project of projects) {
  project.start = project.start || project.periodStart;
  project.end = project.end || project.periodEnd;
  project.state = project.state || project.stateName;
}


/* ==========================================================
   2. CONSTANTES
   ========================================================== */
const ONE_DAY = 24 * 60 * 60 * 1000; // un jour en millisecondes

// months : nombre de mois affichés ; minDayWidth : largeur minimale d'un jour
const VIEWS = {
  month:    { months: 1,  minDayWidth: 36 },
  quarter:  { months: 3,  minDayWidth: 14 },
  semester: { months: 6,  minDayWidth: 7 },
  year:     { months: 12, minDayWidth: 3 }
};

// texte affiché pour chaque état
const STATE_LABELS = {
  planned: 'Planifié',
  active: 'En cours',
  done: 'Terminé'
};


/* ==========================================================
   3. ÉTAT DE L'AFFICHAGE
   ========================================================== */
const today = new Date();
today.setHours(0, 0, 0, 0); // aujourd'hui à minuit

let view = 'quarter';              // échelle choisie
let cursor = addMonths(today, 0);  // 1er jour du premier mois affiché


/* ==========================================================
   4. OUTILS POUR LES DATES ET LE TEXTE
   ========================================================== */
// transforme 'AAAA-MM-JJ' en objet Date
function parseDate(text) {
  const parts = text.slice(0, 10).split('-'); // ignore l'heure éventuelle
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1; // en JavaScript, janvier = 0
  const day = Number(parts[2]);
  return new Date(year, month, day);
}

// nombre de jours entre deux dates
function daysBetween(first, last) {
  return Math.round((last - first) / ONE_DAY);
}

// ajoute des jours à une date
function addDays(date, count) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

// donne le 1er jour du mois situé "count" mois plus tard
function addMonths(date, count) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function isWeekend(date) {
  return date.getDay() === 0 || date.getDay() === 6; // dimanche ou samedi
}

function formatLong(date) {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatShort(date) {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function formatMonth(date) {
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

// empêche un nom de projet d'être interprété comme du HTML
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}


/* ==========================================================
   5. CALCUL DES DIMENSIONS
   ========================================================== */
function getGeometry() {
  const months = VIEWS[view].months;
  const start = cursor;
  const end = addMonths(start, months); // 1er jour APRÈS la période
  const totalDays = daysBetween(start, end);

  let labelWidth = 250; // colonne des noms
  if (window.innerWidth < 640) {
    labelWidth = 140;
  }

  const availableWidth = root.clientWidth - labelWidth;
  const dayWidth = Math.max(VIEWS[view].minDayWidth, availableWidth / totalDays);

  return {
    months: months,
    start: start,
    end: end,
    lastDay: addDays(end, -1),
    totalDays: totalDays,
    labelWidth: labelWidth,
    dayWidth: dayWidth,
    trackWidth: totalDays * dayWidth
  };
}


/* ==========================================================
   6. TITRE ET EN-TÊTE
   ========================================================== */
function renderTitle(geometry) {
  if (!titleElement) {
    return;
  }

  let title = formatMonth(geometry.start);
  if (geometry.months > 1) {
    title = title + ' - ' + formatMonth(geometry.lastDay);
  }

  titleElement.textContent = title;
}

// ligne des mois
function buildMonthsHeader(geometry) {
  let html = '';

  for (let i = 0; i < geometry.months; i++) {
    const monthStart = addMonths(geometry.start, i);
    const nextMonth = addMonths(geometry.start, i + 1);
    const width = daysBetween(monthStart, nextMonth) * geometry.dayWidth;

    let label = formatMonth(monthStart);
    if (width < 110) {
      label = monthStart.toLocaleDateString('fr-FR', { month: 'short' });
    }

    html += '<div class="g-month" style="width:' + width + 'px">' + label + '</div>';
  }

  return html;
}

// une case par jour (quand il y a assez de place)
function buildDayCells(geometry) {
  let html = '';

  for (let i = 0; i < geometry.totalDays; i++) {
    const date = addDays(geometry.start, i);

    let classes = 'g-cell';
    if (isWeekend(date)) {
      classes += ' is-weekend';
    }
    if (daysBetween(today, date) === 0) {
      classes += ' is-today';
    }

    const letter = date.toLocaleDateString('fr-FR', { weekday: 'narrow' });

    html += '<div class="' + classes + '" style="width:' + geometry.dayWidth + 'px">';
    html += '<small>' + letter + '</small><span>' + date.getDate() + '</span>';
    html += '</div>';
  }

  return html;
}

// une case par semaine (quand les jours sont trop étroits)
function buildWeekCells(geometry) {
  let html = '';
  let i = 0;

  while (i < geometry.totalDays) {
    const date = addDays(geometry.start, i);
    const daysSinceMonday = (date.getDay() + 6) % 7;
    const length = Math.min(7 - daysSinceMonday, geometry.totalDays - i);
    const width = length * geometry.dayWidth;

    let classes = 'g-cell g-cell--week';
    const daysToToday = daysBetween(date, today);
    if (daysToToday >= 0 && daysToToday < length) {
      classes += ' is-today';
    }

    html += '<div class="' + classes + '" style="width:' + width + 'px">';
    if (width >= 18) {
      html += '<span>' + date.getDate() + '</span>';
    }
    html += '</div>';

    i += length; // on passe à la semaine suivante
  }

  return html;
}

function buildHeader(geometry) {
  let subTitle = 'Semaines';
  let cells = '';

  if (geometry.dayWidth >= 30) {
    subTitle = 'Jours';
    cells = buildDayCells(geometry);
  } else {
    cells = buildWeekCells(geometry);
  }

  const width = 'style="width:' + geometry.labelWidth + 'px"';

  let html = '<div class="g-hrow"><div class="g-corner" ' + width + '>Projet</div>';
  html += buildMonthsHeader(geometry) + '</div>';
  html += '<div class="g-hrow"><div class="g-corner g-corner--sub" ' + width + '>' + subTitle + '</div>';
  html += cells + '</div>';

  return html;
}


/* ==========================================================
   7. FOND DU DIAGRAMME
   ========================================================== */
// week-ends grisés et traits entre les mois
function buildBackground(geometry) {
  let content = '';

  if (geometry.dayWidth >= 6) {
    for (let i = 0; i < geometry.totalDays; i++) {
      if (isWeekend(addDays(geometry.start, i))) {
        const left = i * geometry.dayWidth;
        content += '<div class="g-we" style="left:' + left + 'px;width:' + geometry.dayWidth + 'px"></div>';
      }
    }
  }

  for (let i = 0; i < geometry.months; i++) {
    const left = daysBetween(geometry.start, addMonths(geometry.start, i)) * geometry.dayWidth;
    content += '<div class="g-mline" style="left:' + left + 'px"></div>';
  }

  let classes = 'g-bg';
  if (geometry.dayWidth >= 30) {
    classes += ' g-bg--days';
  }

  const style = 'left:' + geometry.labelWidth + 'px;width:' + geometry.trackWidth +
    'px;background-size:' + geometry.dayWidth + 'px 100%';

  return '<div class="' + classes + '" style="' + style + '">' + content + '</div>';
}

// trait vertical sur la date du jour
function buildTodayLine(geometry) {
  if (today < geometry.start || today >= geometry.end) {
    return '';
  }

  const left = geometry.labelWidth + (daysBetween(geometry.start, today) + 0.5) * geometry.dayWidth;
  return '<div class="g-today" style="left:' + left + 'px"></div>';
}


/* ==========================================================
   8. BARRES ET LIGNES DES PROJETS
   ========================================================== */
function buildBar(project, geometry) {
  if (!project.start || !project.end) {
    console.warn('Projet sans dates :', project);
    return ''; // pas de dates, donc pas de barre
  }

  const start = parseDate(project.start);
  const end = parseDate(project.end);

  if (end < geometry.start || start > geometry.lastDay) {
    return ''; // le projet est en dehors de la période affichée
  }

  let classes = 'g-bar g-bar--' + project.state;

  // on coupe la barre si elle dépasse de la période
  let visibleStart = start;
  if (start < geometry.start) {
    visibleStart = geometry.start;
    classes += ' clip-l';
  }

  let visibleEnd = end;
  if (end > geometry.lastDay) {
    visibleEnd = geometry.lastDay;
    classes += ' clip-r';
  }

  let title = project.name + ' · ' + STATE_LABELS[project.state];
  if (end < today && project.state !== 'done') {
    classes += ' is-late';
    title += ' (en retard)';
  }
  title += ' · ' + formatLong(start) + ' → ' + formatLong(end);

  const left = daysBetween(geometry.start, visibleStart) * geometry.dayWidth;
  const width = (daysBetween(visibleStart, visibleEnd) + 1) * geometry.dayWidth; // +1 : dernier jour inclus

  let text = '';
  if (width > 120) {
    text = formatShort(start) + ' – ' + formatShort(end);
  }

  return '<a class="' + classes + '" href="/projects/' + project.id + '"' +
    ' style="left:' + left + 'px;width:' + width + 'px"' +
    ' title="' + escapeHtml(title) + '">' + text + '</a>';
}

// une ligne : le nom à gauche, la barre à droite
function buildRow(project, geometry) {
  let html = '<div class="g-row">';
  html += '<div class="g-label" style="width:' + geometry.labelWidth + 'px">';
  html += '<a href="/projects/' + project.id + '">' + escapeHtml(project.name) + '</a>';
  html += '</div>';
  html += '<div class="g-track" style="width:' + geometry.trackWidth + 'px">';
  html += buildBar(project, geometry);
  html += '</div></div>';
  return html;
}

function buildRows(geometry) {
  let html = '';

  for (const project of projects) {
    html += buildRow(project, geometry);
  }

  return html;
}


/* ==========================================================
   9. AFFICHAGE
   ========================================================== */
function render() {
  const geometry = getGeometry();
  const totalWidth = geometry.labelWidth + geometry.trackWidth;

  renderTitle(geometry);

  let html = '<div class="gantt" style="width:' + totalWidth + 'px">';
  html += buildHeader(geometry);
  html += '<div class="g-body">';
  html += buildBackground(geometry);
  html += buildRows(geometry);
  html += buildTodayLine(geometry);
  html += '</div></div>';

  root.innerHTML = html;

  // indique quel bouton d'échelle est actif
  for (const button of document.querySelectorAll('[data-view]')) {
    button.setAttribute('aria-pressed', button.dataset.view === view);
  }
}


/* ==========================================================
   10. BOUTONS
   ========================================================== */
// boutons précédent, suivant et aujourd'hui
function handleAction(event) {
  const action = event.currentTarget.dataset.action;
  const step = VIEWS[view].months;

  if (action === 'prev') {
    cursor = addMonths(cursor, -step);
  } else if (action === 'next') {
    cursor = addMonths(cursor, step);
  } else if (action === 'today') {
    cursor = addMonths(today, 0);
  }

  render();
}

// boutons mois, trimestre, semestre, année
function handleViewChange(event) {
  view = event.currentTarget.dataset.view;
  render();
}


/* ==========================================================
   11. DÉMARRAGE
   ========================================================== */
for (const button of document.querySelectorAll('[data-action]')) {
  button.addEventListener('click', handleAction);
}

for (const button of document.querySelectorAll('[data-view]')) {
  button.addEventListener('click', handleViewChange);
}

window.addEventListener('resize', render); // recalcule les largeurs

if (todayElement) {
  todayElement.textContent = "Aujourd'hui : " + formatLong(today);
}

render();
