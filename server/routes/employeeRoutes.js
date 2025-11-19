const express = require('express');
const router = express.Router();

const employeeController = require('../controller/employeeController');

router.use('/login', employeeController.loginEmployee);
router.post('/register', employeeController.registerEmployee);
router.get('/getAllEmployees', employeeController.getAllEmployees);
router.get('/getAllEmployeeTimeOffs', employeeController.getAllEmployeeTimeOffs);

module.exports = router;