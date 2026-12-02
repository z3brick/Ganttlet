// Labels controller

const express = require('express');
const router = express.Router();
const labelsModel = require("../models/LabelsModel");

// middleware that is specific to this router
const timeLog = (req, res, next) => {
  next();
};
router.use(timeLog);

// reads request data encoded id url (such as post data)
router.use(express.urlencoded());

// define the home page route
router.get('/', async (req, res) => {
  const labels = await labelsModel.getAllLabels();
  res.render('labelsDebug', { labels });
});

// define the label creation route
router.post('/', async (req, res) => {
  const data = req.body;
  await labelsModel.insertLabel(data);
  const labels = await labelsModel.getAllLabels();
  res.render('labelsDebug', {labels});
});

// define a single label page route
router.get('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    const labels = await labelsModel.getLabel(id);
    res.render('labelsDebug', { labels });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define an update label route
// TODO TEST IT
router.post('/:id', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  const data = req.body;
  
  if(Number.isInteger(parseInt(id)))
  {
    await labelsModel.updateLabel(id, data);

    const labels = await labelsModel.getAllLabels();

    res.render('labelsDebug', { labels });
  }
  else
  {
    throw new Error("Id is not valid");
  }
});

// define a delete label route
// TODO TEST IT
router.post('/:id/delete', async (req, res) => {
  // check if id is a valid integer
  const id = req.params.id;
  if(Number.isInteger(parseInt(id)))
  {
    await labelsModel.deleteLabel(id);

    const labels = await labelsModel.getAllLabels();
    
    res.render('labelsDebug', { labels });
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