// Tasks controller

const express = require('express');
const router = express.Router();

// middleware that is specific to this router
const timeLog = (req, res, next) => {
  console.log('Time: ', Date.now());
  next();
};
router.use(timeLog);

// define the home page route : all tasks from all projects
router.get('/', (req, res) => {
  res.send('All tasks from all projects');
});

// define the page route of all tasks from 1 projects
router.get('/:project', (req, res) => {
  res.send('All tasks from project : ' + req.params.project);
});

// define the page route for the creation of a new task in 1 project
router.post('/:project', (req, res) => {
  res.send('Create new task in project : ' + req.params.project);
});

// define the page route of 1 task from 1 project
router.get('/:project/:id', (req, res) => {
  res.send('Task : ' + req.params.id + ' from project : ' + req.params.project);
});

// define the page route for the update of a task in 1 project
router.post('/:project/:id', (req, res) => {
  res.send('Update task : ' + req.params.id + ' from project : ' + req.params.project);
});

// define the page route for the destruction of a task in 1 project
router.post('/:project/:id/delete', (req, res) => {
  res.send('Delete task : ' + req.params.id + ' from project : ' + req.params.project);
});

router.all(`*splat`, (req,res) => {
    res.render("404");
});

router.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Quelque chose s'est mal passé ! mb thx to Macron");
});

module.exports = router;