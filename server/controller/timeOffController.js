const Employee = require('../models/Employee');
const Manager = require('../models/Manager');
const TimeOff = require('../models/TimeOff');
const Day = require('../models/Day');

const requestTimeOff = async (req, res) => {
    const { email, from, info, to, type } = req.body;

    const employee = await Employee.findOne({ email });
    if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
    }

    const timeOff = new TimeOff({
        type,
        from,
        to,
        employee: employee._id,
        status: 'Pending',
        timeOfRequest: new Date(),
        timeOfApproval: null,
        info
    });

    await timeOff.save();
    employee.timeOffs.push(timeOff._id);
    await employee.save();

    res.status(201).json({ message: 'Time off requested' });
};

//Get all time off requests for a team
const getTimeOffRequests = async (req, res) => {
    const { teamId } = req.params;

    const employees = await Employee.find({ team: teamId });
    if (!employees) {
        return res.status(404).json({ message: 'Employees not found' });
    }

    const timeOffs = await TimeOff.find({ employee: { $in: employees.map(employee => employee._id) } });
    if (!timeOffs) {
        return res.status(404).json({ message: 'Time off requests not found' });
    }

    res.status(200).json(timeOffs);
};

//Manager should approve the time off and then add a day to the employee's days array
const approveTimeOff = async (req, res) => {
    const { timeOffId, userEmail } = req.body;
    console.log(timeOffId, userEmail);

    // Find the manager by email
    const manager = await Manager.findOne({ email: userEmail });
    if (!manager) {
        return res.status(404).json({ message: 'Manager not found' });
    }

    // Find the time off request by its ID
    const timeOff = await TimeOff.findById(timeOffId);
    if (!timeOff) {
        return res.status(404).json({ message: 'Time off not found' });
    }

    // Update the time off status to 'Approved'
    timeOff.status = 'Approved';
    timeOff.timeOfApproval = new Date();
    await timeOff.save();

    // Find the employee associated with the time off request
    const employee = await Employee.findById(timeOff.employee);
    if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
    }

    // Parse the from and to dates, then calculate the number of days between them
    const fromDate = new Date(timeOff.from);
    const toDate = new Date(timeOff.to);
    const daysToAdd = Math.ceil((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;

    // Initialize a variable to iterate over the date range
    const currentDate = new Date(fromDate);

    for (let i = 0; i < daysToAdd; i++) {
        // Create a new Day object for each day in the range
        const day = new Day({
            date: new Date(currentDate), // Copy the current date
            type: timeOff.type,
            from: timeOff.from,
            to: timeOff.to,
            employee: employee._id,
            info: timeOff.info
        });

        // Save the day and add it to the employee's days array
        await day.save();
        employee.days.push(day._id);

        // Increment the current date by one day
        currentDate.setDate(currentDate.getDate() + 1);
    }

    // Save the updated employee data
    await employee.save();

    // Respond with a success message
    res.status(200).json({ message: 'Time off approved' });
};

const rejectTimeOff = async (req, res) => {
    const { timeOffId, userEmail } = req.body;

    // Find the manager by email
    const manager = await Manager.findOne({ email: userEmail });
    if (!manager) {
        return res.status(404).json({ message: 'Manager not found' });
    }
    
    // Find the time off request by its ID
    const timeOff = await TimeOff.findById(timeOffId);
    if (!timeOff) {
        return res.status(404).json({ message: 'Time off not found' });
    }

    // Update the time off status to 'Rejected'
    timeOff.status = 'Rejected';
    await timeOff.save();

    // Respond with a success message
    res.status(200).json({ message: 'Time off rejected' });
}

module.exports = {
    requestTimeOff,
    getTimeOffRequests,
    approveTimeOff,
    rejectTimeOff
};


