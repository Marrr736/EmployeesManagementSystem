const mongoose = require('mongoose');
const Day = require('./models/Day');
const Employee = require('./models/Employee');
const Manager = require('./models/Manager');
const Team = require('./models/Team');
const bcrypt = require('bcrypt');

const mongoURI = 'mongodb://localhost:27017/db';
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });

const firstNames = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Hank', 'Ivy', 'Jack'];
const lastNames = ['Johnson', 'Smith', 'Lee', 'Taylor', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Thomas'];

function getRandomName() {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    return { firstName, lastName };
}

async function getRandomWorkdays(employeeId) {
    let days = [];
    let attempts = 0;
    while (days.length < 10 && attempts < 50) {
        const randomDay = Math.floor(Math.random() * (31 - 1) + 1);
        const date = new Date(2024, 4, randomDay);
        if (date.getDay() !== 0 && date.getDay() !== 6 && !days.some(d => d.getDate() === date.getDate())) {
            const existingDay = await Day.findOne({ employee: employeeId, date });
            if (!existingDay) {
                days.push(date);
            }
        }
        attempts++;
    }
    return days;
}

async function findOrCreateEmployee(index, teamId = null) {
    const { firstName, lastName } = getRandomName();
    const email = `${firstName.toLowerCase()}${lastName.toLowerCase()}@example.com`;

    let employee = await Employee.findOne({ email });
    const hashedPassword = await bcrypt.hash('1234', 10);
    if (!employee) {
        employee = new Employee({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            days: [],
            team: teamId  // Associate team ID if provided
        });
        employee = await employee.save();

        const workingDays = await getRandomWorkdays(employee._id);
        const dayDocuments = workingDays.map(day => new Day({
            date: day,
            type: 'working',
            from: '09:00',
            to: '17:00',
            employee: employee._id,
            info: 'Regular workday'
        }));

        const savedDays = await Day.insertMany(dayDocuments);
        const dayIds = savedDays.map(day => day._id);
        employee.days.push(...dayIds);
        await employee.save();
    } else if (teamId && !employee.team) {
        // Update employee if already exists but without a team
        employee.team = teamId;
        await employee.save();
    }
    return employee;
}

async function createTeams(employees) {
    const manager = await Manager.findOne({ email: "manager@mail.com" });
    if (!manager) {
        console.log('Manager not found, cannot create teams without a manager.');
        return;
    }

    const teamNames = ['Development', 'Marketing', 'Operations'];
    const slices = [[0, 5], [5, 10], [10, 15]];

    for (let i = 0; i < teamNames.length; i++) {
        let team = await Team.findOne({ name: teamNames[i], manager: manager._id });
        if (!team) {
            team = new Team({
                name: teamNames[i],
                manager: manager._id,
                employees: employees.slice(...slices[i]).map(emp => emp._id)
            });
            await team.save();
            console.log(`Team ${teamNames[i]} created successfully.`);
            // Update each employee with the new team ID
            for (let emp of employees.slice(...slices[i])) {
                await Employee.findByIdAndUpdate(emp._id, { $set: { team: team._id } });
            }
        } else {
            console.log(`Team ${teamNames[i]} already exists.`);
        }
    }
}

async function seedEmployeesAndTeams() {
    try {
        // Create employees without team association initially
        const employeePromises = firstNames.map((_, index) => findOrCreateEmployee(index + 1));
        const employees = await Promise.all(employeePromises);
        console.log('Employee check complete.');

        await createTeams(employees);
    } catch (error) {
        console.error('Failed to seed database:', error);
    }
}

seedEmployeesAndTeams();