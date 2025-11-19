const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const EmployeeSchema = new Schema({
    firstName: String,
    lastName: String,
    role: {
        type: String,
        default: 'Employee'
    },
    email: String,
    password: String,
    days: [{
        type: Schema.Types.ObjectId,
        ref: 'Day'
    }],
    team: {
        type: Schema.Types.ObjectId,
        ref: 'Team'
    },
    timeOffs: [{
        type: Schema.Types.ObjectId,
        ref: 'TimeOff'
    }]
});

const Employee = mongoose.model('Employee', EmployeeSchema);
module.exports = Employee;