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
router.use(express.urlencoded());

// define the home page route
router.get('/', async (req, res) => {
  const tasks = await tasksModel.getAllTasks();
  res.render('tasksDebug', { tasks });
});

// define the "tasks from project" page route
router.get('/project/:project', async (req, res) => {
  const project = req.params.project;

  if(Number.isInteger(parseInt(project)))
  {
    const tasks = await tasksModel.getAllTasks(project);
    res.render('tasksDebug', { tasks });
    console.log(tasks);
  }
  else
  {
    throw new Error("Project id is not valid");
  }
});

// define the task creation route
router.post('/', async (req, res) => {
  const data = req.body;
  await tasksModel.insertTask(data);
  const tasks = await tasksModel.getAllTasks();
  res.render('tasksDebug', {tasks});
});

// define a single task page route
router.get('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    const tasks = await tasksModel.getTask(id);
    res.render('tasksDebug', { tasks });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define an update task route
// TODO TEST IT
router.post('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  const data = req.body;

  if(Number.isInteger(parseInt(id)))
  {
    await tasksModel.updateTask(id, data);

    const tasks = await tasksModel.getAllTasks();

    res.render('tasksDebug', { tasks });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define a delete task route
// TODO TEST IT
router.post('/:id/delete', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    await tasksModel.deleteTask(id);

    const tasks = await tasksModel.getAllTasks();
    
    res.render('tasksDebug', { tasks });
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