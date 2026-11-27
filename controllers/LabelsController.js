// Labels controller

const express = require('express');
const router = express.Router();

// middleware that is specific to this router
const timeLog = (req, res, next) => {
  console.log('Time: ', Date.now());
  next();
};
router.use(timeLog);

// define the home page route
router.get('/', (req, res) => {
  res.send('Labels home page');
});

// define the label creation route
router.post('/', (req, res) => {
  res.send('new label creation');
});

// define a single label page route
router.get('/:id', (req, res) => {
  res.send('About label : ' + req.params.id);
});

// define an update label route
router.post('/:id', (req, res) => {
  res.send('Update label : ' + req.params.id);
});

// define a delete label route
router.post('/:id/delete', (req, res) => {
  res.send('Delete label : ' + req.params.id);
});

router.all(`*splat`, (req,res) => {
    res.render("404");
});

router.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Quelque chose s'est mal passé ! mb thx to Macron");
});

module.exports = router;