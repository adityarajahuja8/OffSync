const User = require('../models/User');
const Leave = require('../models/Leave');
const Reimbursement = require('../models/Reimbursement');
const Notification = require('../models/Notification');

// @desc    Get all users
// @route   GET /api/users
// @access  Admin, Manager
const getUsers = async (req, res) => {
    try {
        let filter = {};

        // Manager can only see employees
        if (req.user.role === 'manager') {
            filter.role = 'employee';
        }

        const users = await User.find(filter).select('-__v').sort({ createdAt: -1 });
        res.json({
            success: true,
            count: users.length,
            users,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Admin, Manager
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        // Admin can set employee or manager
        if (req.user.role === 'admin') {
            if (!['employee', 'manager'].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Admin can only assign employee or manager roles',
                });
            }
        }

        // Manager can only set employee role
        if (req.user.role === 'manager') {
            if (role !== 'employee') {
                return res.status(400).json({
                    success: false,
                    message: 'Managers can only assign employee role',
                });
            }
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({
            success: true,
            message: `User role updated to ${role}`,
            user,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Approve a user account
// @route   PUT /api/users/:id/approve
// @access  Admin, Manager
const approveUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.isApproved) {
            return res.status(400).json({ success: false, message: 'User is already approved' });
        }

        // Admin can approve managers and employees
        // Manager can only approve employees
        if (req.user.role === 'manager' && user.role !== 'employee') {
            return res.status(403).json({
                success: false,
                message: 'Managers can only approve employee accounts',
            });
        }

        user.isApproved = true;
        await user.save();

        // Notify the user
        try {
            await Notification.create({
                userId: user._id,
                message: 'Your account has been approved! You can now access the dashboard.',
                type: 'account',
                relatedId: user._id,
            });
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        res.json({
            success: true,
            message: `${user.name}'s account has been approved`,
            user,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
        }

        await Leave.deleteMany({ employee: user._id });
        await Reimbursement.deleteMany({ employee: user._id });
        await Notification.deleteMany({ userId: user._id });
        await user.deleteOne();

        res.json({ success: true, message: 'User and associated data deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/users/stats
// @access  Admin, Manager
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalEmployees = await User.countDocuments({ role: 'employee' });
        const totalManagers = await User.countDocuments({ role: 'manager' });
        const pendingApprovals = await User.countDocuments({ isApproved: false });

        const totalLeaves = await Leave.countDocuments();
        const pendingLeaves = await Leave.countDocuments({ status: 'pending' });
        const approvedLeaves = await Leave.countDocuments({ status: 'approved' });
        const rejectedLeaves = await Leave.countDocuments({ status: 'rejected' });

        const sickLeaves = await Leave.countDocuments({ leaveType: 'sick' });
        const casualLeaves = await Leave.countDocuments({ leaveType: 'casual' });
        const earnedLeaves = await Leave.countDocuments({ leaveType: 'earned' });

        const totalReimbursements = await Reimbursement.countDocuments();
        const pendingReimbursements = await Reimbursement.countDocuments({ status: 'pending' });
        const approvedReimbursements = await Reimbursement.countDocuments({ status: 'approved' });
        const rejectedReimbursements = await Reimbursement.countDocuments({ status: 'rejected' });

        const recentLeaves = await Leave.find()
            .populate('employee', 'name email department role')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            stats: {
                users: { total: totalUsers, employees: totalEmployees, managers: totalManagers, pendingApprovals },
                leaves: {
                    total: totalLeaves,
                    pending: pendingLeaves,
                    approved: approvedLeaves,
                    rejected: rejectedLeaves,
                },
                leaveTypes: {
                    sick: sickLeaves,
                    casual: casualLeaves,
                    earned: earnedLeaves,
                },
                reimbursements: {
                    total: totalReimbursements,
                    pending: pendingReimbursements,
                    approved: approvedReimbursements,
                    rejected: rejectedReimbursements,
                },
                recentLeaves,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = { getUsers, updateUserRole, approveUser, deleteUser, getDashboardStats };
