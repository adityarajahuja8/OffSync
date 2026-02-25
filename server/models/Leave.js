const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        leaveType: {
            type: String,
            enum: ['sick', 'casual', 'earned'],
            required: [true, 'Please specify leave type'],
        },
        startDate: {
            type: Date,
            required: [true, 'Please provide start date'],
        },
        endDate: {
            type: Date,
            required: [true, 'Please provide end date'],
        },
        reason: {
            type: String,
            required: [true, 'Please provide a reason'],
            maxlength: [500, 'Reason cannot exceed 500 characters'],
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        remarks: {
            type: String,
            default: '',
            maxlength: [300, 'Remarks cannot exceed 300 characters'],
        },
    },
    { timestamps: true }
);

// Virtual: calculate number of days
leaveSchema.virtual('days').get(function () {
    const diff = this.endDate - this.startDate;
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
});

leaveSchema.set('toJSON', { virtuals: true });
leaveSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Leave', leaveSchema);
