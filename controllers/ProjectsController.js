// Projects controller

const express = require('express');
const router = express.Router();
const projectsModel = require("../models/ProjectsModel");

// middleware that is specific to this router
const timeLog = (req, res, next) => {
  next();
};
router.use(timeLog);

// reads request data encoded id url (such as post data)
router.use(express.urlencoded());

// define the home page route
router.get('/', async (req, res) => {
  const projects = await projectsModel.getAllProjects();
  res.render('projects', { projects });
});

router.get('/fav', async (req, res) => {
  const projects = await projectsModel.getFavProjects();
  res.render('projects', { projects });
});

// define the project creation route
router.post('/', async (req, res) => {
  const data = req.body;
  await projectsModel.insertProject(data);
  const projects = await projectsModel.getAllProjects();
  res.render('projects', {projects});
});

// define a single project page route
router.get('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    const projects = await projectsModel.getProject(id);
    res.render('projects', { projects });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define an update project route

router.post('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  const data = req.body;
  
  if(Number.isInteger(parseInt(id)))
  {
    await projectsModel.updateProject(id, data);

    const projects = await projectsModel.getAllProjects();

    res.render('projects', { projects });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

router.post('/:id/fav', async (req, res) => {
  const id = req.params.id;
  if (Number.isInteger(parseInt(id))) {
    await projectsModel.toggleFav(id);
    res.redirect('/projects');
  } else {
    throw new Error("Id is not valid");
  }
});

// define a delete project route

router.post('/:id/delete', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    await projectsModel.deleteProject(id);

    const projects = await projectsModel.getAllProjects();
    
    res.render('projects', { projects });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define the project edit page route
router.get('/:id/edit', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if (Number.isInteger(parseInt(id)))
  {
    const result = await projectsModel.getProject(id);
    // getProject peut renvoyer un tableau ou un seul objet
    const project = Array.isArray(result) ? result[0] : result;

    if (!project) {
      return res.status(404).render('404');
    }

    const state = Number(project.state);
    res.render('project-edit', {
      project,
      dateStart: toInputDate(project.periodStart),
      dateEnd: toInputDate(project.periodEnd),
      states: {
        planned: state === 1,
        inProgress: state === 2,
        done: state === 3,
      },
    });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// handle 404 not found
router.all(`*splat`, (req,res) => {
    res.render("404");
});

// handle errors
router.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).send("Quelque chose s'est mal passé ! mb thx to Macron");
});

module.exports = router;