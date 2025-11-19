const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TimeOffSchema = new Schema({
    type: {
        type: String,
        enum: ['vacation', 'sick leave', 'Day Off', 'other'],
        default: 'working'
    },
    from:{
        type: Date,
        required: true
    },
    to: {
        type: Date,
        required: true
    },
    employee: {
        type: Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    timeOfRequest: Date,
    timeOfApproval: Date,
    info: String
});

const TimeOff = mongoose.model('TimeOff', TimeOffSchema);
module.exports = TimeOff;