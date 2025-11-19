const express = require('express');
const router = express.Router();

const managerController = require('../controller/managerController');

router.get('/getManagerByEmail', managerController.getManagerByEmail);
router.get('/getAllTeams', managerController.getAllTeams);
router.post('/createTeam', managerController.createTeam);
router.post('/addMember/:teamId', managerController.addMember);
router.post('/removeMember/:teamId', managerController.removeMember);
router.delete('/deleteTeam/:teamId', managerController.deleteTeam);
router.get('/getAllTimeOffsFromTeam', managerController.getAllTimeOffsFromTeam);

module.exports = router;