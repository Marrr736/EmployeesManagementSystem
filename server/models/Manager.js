const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ManagerSchema = new Schema({
    firstName: String,
    lastName: String,
    role: {
        type: String,
        default: 'Manager'
    },
    email: String,
    password: String,
    teams: [{
        type: Schema.Types.ObjectId,
        ref: 'Team'
    }],
    timeOffs: [{
        type: Schema.Types.ObjectId,
        ref: 'TimeOff'
    }]
});

const Manager = mongoose.model('Manager', ManagerSchema);
module.exports = Manager;