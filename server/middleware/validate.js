const { body, validationResult } = require('express-validator');

// Middleware to check validation results
const handleValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map((e) => e.msg),
        });
    }
    next();
};

// Validation rules for registration
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body('role')
        .optional()
        .isIn(['employee', 'manager'])
        .withMessage('Invalid role'),
    handleValidation,
];

// Validation rules for login
const loginValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidation,
];

// Validation rules for leave application
const leaveValidation = [
    body('leaveType')
        .isIn(['sick', 'casual', 'earned'])
        .withMessage('Leave type must be sick, casual, or earned'),
    body('startDate')
        .isISO8601()
        .withMessage('Start date must be a valid date'),
    body('endDate').isISO8601().withMessage('End date must be a valid date'),
    body('reason')
        .trim()
        .notEmpty()
        .withMessage('Reason is required')
        .isLength({ max: 500 })
        .withMessage('Reason cannot exceed 500 characters'),
    handleValidation,
];

// Validation rules for leave status update
const leaveStatusValidation = [
    body('status')
        .isIn(['approved', 'rejected'])
        .withMessage('Status must be approved or rejected'),
    body('remarks')
        .optional()
        .isLength({ max: 300 })
        .withMessage('Remarks cannot exceed 300 characters'),
    handleValidation,
];

// Validation rules for reimbursement application
const reimbursementValidation = [
    body('amount')
        .isFloat({ min: 1 })
        .withMessage('Amount must be at least 1'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
    handleValidation,
];

// Validation rules for reimbursement status update
const reimbursementStatusValidation = [
    body('status')
        .isIn(['approved', 'rejected'])
        .withMessage('Status must be approved or rejected'),
    body('remarks')
        .optional()
        .isLength({ max: 300 })
        .withMessage('Remarks cannot exceed 300 characters'),
    handleValidation,
];

module.exports = {
    registerValidation,
    loginValidation,
    leaveValidation,
    leaveStatusValidation,
    reimbursementValidation,
    reimbursementStatusValidation,
};
