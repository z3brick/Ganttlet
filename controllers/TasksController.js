// Tasks controller

const express = require('express');
const router = express.Router();
const tasksModel = require("../models/TasksModel");

// middleware that is specific to this router
const timeLog = (req, res, next) => {
  next();
};
router.use(timeLog);

// put in req.body the data encoded on url (such as post data)
router.use(express.urlencoded({ extended: true }));

// Utils --------------------------------------------------------

/**
 * Parse an id coming from the url.
 * Throws a 400 error if it's not a valid integer.
 */
function parseId(value, label = "Id") {
  const id = parseInt(value);

  if (!Number.isInteger(id)) {
    const err = new Error(`${label} is not valid`);
    err.status = 400;
    throw err;
  }

  return id;
}

// Routes --------------------------------------------------------
// (Express 5 forwards errors thrown/rejected in async handlers
//  to the error middleware below, no try/catch needed)

// define the home page route
// getAllTasks needs a project, so without one the list is empty
router.get('/', async (req, res) => {
  const tasks = await tasksModel.getAllTasks();
  res.render('tasksDebug', { tasks });
});

// define the "tasks from project" page route
router.get('/project/:project', async (req, res) => {
  const projectId = parseId(req.params.project, "Project id");

  const tasks = await tasksModel.getAllTasks(projectId);
  res.render('tasksDebug', { tasks });
});

// define the task creation route
router.post('/', async (req, res) => {
  const data = req.body;

  await tasksModel.insertTask(data);
  res.redirect(`/tasks/project/${parseInt(data.project_id)}`);
});

// define a single task page route
router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);

  const tasks = await tasksModel.getTask(id);
  res.render('tasksDebug', { tasks });
});

// define an update task route
// The model recomputes the WBS (and the WBS of the subtasks)
// if the parent or the project changed, and returns the task's project id.
router.post('/:id', async (req, res) => {
  const id = parseId(req.params.id, "Task id");

  const projectId = await tasksModel.updateTask(id, req.body);
  res.redirect(`/tasks/project/${projectId}`);
});

// define a delete task route
router.post('/:id/delete', async (req, res) => {
  const id = parseId(req.params.id);

  const projectId = await tasksModel.deleteTask(id);
  res.redirect(`/tasks/project/${projectId}`);
});

// handle 404 not found
router.all(`*splat`, (req, res) => {
  res.status(404).render("404");
});

// handle errors
router.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).send("Quelque chose s'est mal passé ! mb thx to Macron");
});

module.exports = router;