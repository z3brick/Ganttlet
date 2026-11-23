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

// Routing
const labels = require('./controllers/LabelsController');
const projects = require('./controllers/ProjectsController');
const tasks = require('./controllers/TasksController');

app.use("/labels", labels);
app.use("/projects", projects);
app.use("/tasks", tasks);

app.get("/", (req, res) => {
    res.render('index');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});