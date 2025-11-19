const bcrypt = require('bcrypt');
const Employee = require('../models/Employee');
const Manager = require('../models/Manager');
const TimeOff = require('../models/TimeOff');

const loginEmployee = async (req, res) => {
    const { email, password } = req.body;
    const employee = await Employee.findOne({ email }).exec();
    const manager = await Manager.findOne({ email }).exec();

    //check if employee or manager and log in accordingly
    if(employee) {
        // Check if password matches
        const match = await bcrypt.compare(password, employee.password);
        if (match) {
            // Passwords match, proceed with login
            res.status(200).send(JSON.stringify(employee));
        } else {
            // Passwords do not match
            res.status(401).send(JSON.stringify("Invalid email or password"));
        }
    } else if(manager) {
        // Check if password matches
        const match = await bcrypt.compare(password, manager.password);
        if (match) {
            // Passwords match, proceed with login
            res.status(200).send(JSON.stringify(manager));
        } else {
            // Passwords do not match
            res.status(401).send(JSON.stringify("Invalid email or password"));
        }
    } else {
        // User not found
        res.status(404).send(JSON.stringify("User not found"));
    }
};

const registerEmployee = async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const existingEmployee = await Employee.findOne({ email }).exec();
    if(!existingEmployee) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newEmployee = new Employee({
            firstName,
            lastName,
            role: "",
            email,
            password: hashedPassword
        });
        await newEmployee.save();
        res.status(200).send(JSON.stringify("Employee created successfully"));
    } else {
        res.status(403).send(JSON.stringify("Employee already exists, please login"));
    }
};

//get all employees
const getAllEmployees = async (req, res) => {
    const employees = await Employee.find().exec();
    res.status(200).send(JSON.stringify(employees));
}

const getAllEmployeeTimeOffs = async (req, res) => {
    const { email } = req.query;
    console.log(email);
    const employee = await Employee.findOne({ email }).exec();
    if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
    }

    const timeOffs = await TimeOff.find({ employee: employee._id });
    console.log(timeOffs);
    res.status(200).json(timeOffs);
}

module.exports = { loginEmployee, registerEmployee, getAllEmployees, getAllEmployeeTimeOffs };