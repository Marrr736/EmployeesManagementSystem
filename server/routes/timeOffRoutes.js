const express = require('express');
const router = express.Router();

const timeOffController = require('../controller/timeOffController');

router.post('/requestTimeOff', timeOffController.requestTimeOff);
router.get('/getTimeOffRequests/:teamId', timeOffController.getTimeOffRequests);
router.post('/approveTimeOff', timeOffController.approveTimeOff);
router.post('/rejectTimeOff', timeOffController.rejectTimeOff);

module.exports = router;