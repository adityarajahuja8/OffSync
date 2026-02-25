const express = require('express');
const router = express.Router();
const {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus,
    deleteLeave,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { leaveValidation, leaveStatusValidation } = require('../middleware/validate');

// Employee/Manager routes (admin blocked in controller)
router.post('/', protect, authorize('employee', 'manager'), leaveValidation, applyLeave);
router.get('/', protect, getMyLeaves);
router.delete('/:id', protect, deleteLeave);

// Manager/Admin routes
router.get('/all', protect, authorize('manager', 'admin'), getAllLeaves);
router.put('/:id', protect, authorize('manager', 'admin'), leaveStatusValidation, updateLeaveStatus);

module.exports = router;
