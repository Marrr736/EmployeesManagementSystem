const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TeamSchema = new Schema({
    name: String,
    manager: {
        type: Schema.Types.ObjectId,
        ref: 'Manager'
    },
    employees: [{
        type: Schema.Types.ObjectId,
        ref: 'Employee'
    }]
});

const Team = mongoose.model('Team', TeamSchema);
module.exports = Team;