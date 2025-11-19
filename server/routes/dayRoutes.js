const express = require('express');
const router = express.Router();

const dayController = require('../controller/dayController');

router.post('/addDay', dayController.addDay);
router.delete('/removeDay', dayController.removeDay);
router.get('/getDaysFromEmployee', dayController.getDaysFromEmployee);

module.exports = router;