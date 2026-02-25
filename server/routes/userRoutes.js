const express = require('express');
const router = express.Router();
const {
    getUsers,
    updateUserRole,
    approveUser,
    deleteUser,
    getDashboardStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', protect, authorize('admin', 'manager'), getUsers);
router.get('/stats', protect, authorize('admin', 'manager'), getDashboardStats);
router.put('/:id/role', protect, authorize('admin', 'manager'), updateUserRole);
router.put('/:id/approve', protect, authorize('admin', 'manager'), approveUser);
router.delete('/:id', protect, authorize('admin', 'manager'), deleteUser);

module.exports = router;
