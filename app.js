const express = require("express");
const hbs = require("hbs");
const app = express();
const PORT = 8080;
const path = require('path');

// Configuration de Handlebars pour Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials")); // On définit le dossier des partials (composants e.g. header, footer, menu...)
app.use(express.static(path.join(__dirname, 'public')));

// Helpers Handlebars
hbs.registerHelper('eq', (a, b) => a === b);
// Sérialise en JSON pour la page (échappe "<" pour éviter de casser la balise <script>)
hbs.registerHelper('json', (v) => JSON.stringify(v).replace(/</g, '\\u003c'));

// --- Données de test ---
// À remplacer par la base SQLite :
//   SELECT * FROM project;  /  SELECT * FROM label;
//   puis, pour chaque projet, ses tâches avec leurs dates (task + task_date).
const labels = [
  { id: 1, name: 'Urgent',   color: '#FF7373' },
  { id: 2, name: 'Design',   color: '#8CDECC' },
  { id: 3, name: 'Backend',  color: '#6C8EAD' },
  { id: 4, name: 'Frontend', color: '#B2FFDE' },
  { id: 5, name: 'Réunion',  color: '#FFB1AA' },
  { id: 6, name: 'Bug',      color: '#E5A93C' },
];

const projects = [
  {
    id: 1, name: 'Refonte du site web', state: 'ACTIVE', isFav: true,
    resume: "Moderniser le site vitrine : nouvelle charte graphique, nouvelle navigation et amélioration des performances.",
    dateStart: '2026-09-01', dateEnd: '2026-12-31',
    tasks: [
      { id: 1, name: 'Cadrage du projet',    state: 'DONE',        start: '2026-09-01', end: '2026-09-15' },
      { id: 4, name: 'Conception graphique', state: 'TODO',        start: '2026-10-05', end: '2026-10-16' },
      { id: 3, name: 'Cahier des charges',   state: 'IN_PROGRESS', start: '2026-11-16', end: '2026-12-04' },
    ],
  },
  {
    id: 2, name: 'Application mobile', state: 'PLANNED', isFav: true,
    resume: "Application iOS et Android pour suivre ses projets en déplacement.",
    dateStart: '2027-01-10', dateEnd: '2027-06-30',
    tasks: [],
  },
  {
    id: 3, name: 'Migration cloud', state: 'ACTIVE', isFav: true,
    resume: "Déplacer l'infrastructure existante vers le cloud et automatiser les déploiements.",
    dateStart: '2026-10-01', dateEnd: '2027-03-31',
    tasks: [
      { id: 8, name: "Inventaire de l'infrastructure", state: 'IN_PROGRESS', start: '2026-10-12', end: '2026-11-27' },
    ],
  },
  {
    id: 4, name: 'Audit de sécurité', state: 'COMPLETED', isFav: false,
    resume: "Audit des accès et des sauvegardes, avec un plan de correction.",
    dateStart: '2026-05-04', dateEnd: '2026-07-10',
    tasks: [
      { id: 9, name: 'Revue des accès', state: 'DONE', start: '2026-05-04', end: '2026-06-05' },
    ],
  },
  {
    id: 5, name: 'Ancien intranet', state: 'ARCHIVED', isFav: false,
    resume: "",
    dateStart: '2025-01-13', dateEnd: '2025-09-30',
    tasks: [],
  },
];

// --- Accueil : projets favoris (le Gantt attend start / end) ---
app.get('/', (req, res) => {
  const favorites = projects
    .filter((p) => p.isFav)
    .map((p) => ({ id: p.id, name: p.name, state: p.state, start: p.dateStart, end: p.dateEnd, tasks: p.tasks }));

  res.render('index', {active: 'home', projects: favorites });
});

app.get('/labels', (req, res) => {
  res.render('labels', {active: 'labels', labels });
});

app.get('/projets', (req, res) => {
  res.render('projets', {active: 'projets', projects });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});