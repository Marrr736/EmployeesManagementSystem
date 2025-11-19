const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const DaySchema = new Schema({
    date: {
        type: Date
    },
    type: {
        type: String,
        default: 'Working'
    },
    from: String,
    to: String,
    employee: {
        type: Schema.Types.ObjectId,
        ref: 'Employee'
    },
    info: String
});

const Day = mongoose.model('Day', DaySchema);
module.exports = Day;