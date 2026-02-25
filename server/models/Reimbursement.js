const mongoose = require('mongoose');

const reimbursementSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        amount: {
            type: Number,
            required: [true, 'Please provide the amount'],
            min: [1, 'Amount must be at least 1'],
        },
        description: {
            type: String,
            required: [true, 'Please provide a description'],
            maxlength: [500, 'Description cannot exceed 500 characters'],
        },
        billUrl: {
            type: String,
            default: '',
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

module.exports = mongoose.model('Reimbursement', reimbursementSchema);
