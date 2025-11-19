const Day = require('../models/Day');
const Employee = require('../models/Employee');

const addDay = async (req, res) => {
    const { date, type, from, to, email, info } = req.body;
    console.log(req.body);

    try {
        const employee = await Employee.findOne({ email: email });
        if (!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }
    
        const day = new Day({
            date: date,
            type: type,
            from: from,
            to: to,
            employee: employee._id,
            info: info
        });
    
        await day.save();
        employee.days.push(day._id);
        await employee.save();  // Ensure you save changes to the employee too
    
        res.status(201).json(day);
    } catch (error) {
        console.error("Failed to add day:", error);
        res.status(500).json({ error: "Error creating day", details: error.message });
    }
}

const removeDay = async (req, res) => {
    const { id } = req.body;

    try {
        const day = await Day.findByIdAndDelete(id);
        if (!day) {
            return res.status(404).json({ error: "Day not found" });
        }

        const employee = await Employee.findById(day.employee);
        employee.days = employee.days.filter(dayId => dayId !== id);
        await employee.save();

        res.status(200).json(day);
    } catch (error) {
        res.status(500).json({ error: "Error deleting day" });
    }
};

const getDaysFromEmployee = async (req, res) => {
    const { email } = req.query;

    try {
        const employee = await Employee.findOne({
            email: email
        });

        if (!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }

        const days = await Day.find({
            employee: employee._id
        });

        //return list of days, if there is no empty array 
        const filteredDays = days.map(day => {
            return {
                id: day._id,
                date: day.date,
                type: day.type,
                from: day.from,
                to: day.to,
                employee: employee,
                info: day.info
            }
        });
        res.status(200).json(filteredDays);
    } catch (error) {
        res.status(500).json({ error: "Error fetching days" });
    }
}

module.exports = {
    addDay,
    removeDay,
    getDaysFromEmployee
};