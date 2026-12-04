const express = require("express");
const hbs = require("hbs");
const app = express();
const PORT = 8080;
const path = require('path');

// Configuration of the Handlebars for Express
app.set("view engine", "hbs"); // On définit le moteur de template que Express va utiliser
app.set("views", path.join(__dirname, "views")); // On définit le dossier des vues (dans lequel se trouvent les fichiers .hbs)
hbs.registerPartials(path.join(__dirname, "views", "partials")); // On définit le dossier des partials (composants e.g. header, footer, menu...)

// Configuration of static files
app.use(express.static("public"));

// Helpers Handlebars
hbs.registerHelper('eq', (a, b) => a === b);
// Sérialise en JSON pour la page (échappe "<" pour éviter de casser la balise <script>)
hbs.registerHelper('json', (v) => JSON.stringify(v).replace(/</g, '\\u003c'));

hbs.registerHelper('formatDate', (date) =>
  date
    ? new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '')
    : ''
);

// Routing
const labels = require('./controllers/LabelsController');
const projects = require('./controllers/ProjectsController');
const tasks = require('./controllers/TasksController');

const projectsModel = require('./models/ProjectsModel');

app.use("/labels", labels);
app.use("/projects", projects);
app.use("/tasks", tasks);

app.get('/', async function (req, res) {
  const favorites = await projectsModel.getFavProjects();
  const projects = [];

  for (const favorite of favorites) {
    projects.push({
      id: favorite.id,
      name: favorite.name,
      state: favorite.stateName,
      start: projectsModel.toInputDate(favorite.periodStart),
      end: projectsModel.toInputDate(favorite.periodEnd)
    });
  }

  res.render('index', { projects: projects });
});

// TODO : redirect to 404 not found
app.all(`*splat`, (req,res) => {
    res.render("404");
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).send("Quelque chose s'est mal passé ! mb thx to Macron");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});