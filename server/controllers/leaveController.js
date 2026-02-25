const Leave = require('../models/Leave');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Employee, Manager
const applyLeave = async (req, res) => {
    try {
        // Block admin from applying
        if (req.user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin cannot apply for leave',
            });
        }

        const { leaveType, startDate, endDate, reason } = req.body;

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
            return res.status(400).json({
                success: false,
                message: 'End date cannot be before start date',
            });
        }

        const leave = await Leave.create({
            employee: req.user._id,
            leaveType,
            startDate: start,
            endDate: end,
            reason,
        });

        await leave.populate('employee', 'name email department role');

        // Send notification to the appropriate approver
        try {
            if (req.user.role === 'manager') {
                // Manager leave → notify admin
                const admins = await User.find({ role: 'admin' });
                for (const admin of admins) {
                    await Notification.create({
                        userId: admin._id,
                        message: `New leave request from Manager ${req.user.name} (${leaveType}).`,
                        type: 'leave',
                        relatedId: leave._id,
                    });
                }
            } else {
                // Employee leave → notify their manager or all managers
                const managers = await User.find({ role: 'manager', isApproved: true });
                for (const mgr of managers) {
                    await Notification.create({
                        userId: mgr._id,
                        message: `New leave request from ${req.user.name} (${leaveType}).`,
                        type: 'leave',
                        relatedId: leave._id,
                    });
                }
            }
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Leave application submitted successfully',
            leave,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Get own leave requests
// @route   GET /api/leaves
// @access  Employee, Manager
const getMyLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find({ employee: req.user._id })
            .populate('approvedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: leaves.length,
            leaves,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Get all leave requests (for managers/admins)
// @route   GET /api/leaves/all
// @access  Manager, Admin
const getAllLeaves = async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) filter.status = req.query.status;
        if (req.query.leaveType) filter.leaveType = req.query.leaveType;

        let leaves = await Leave.find(filter)
            .populate('employee', 'name email department role')
            .populate('approvedBy', 'name')
            .sort({ createdAt: -1 });

        // Manager can only see employee leaves (not other managers')
        if (req.user.role === 'manager') {
            leaves = leaves.filter((l) => l.employee?.role === 'employee');
        }

        res.json({
            success: true,
            count: leaves.length,
            leaves,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Update leave status (approve/reject)
// @route   PUT /api/leaves/:id
// @access  Manager, Admin
const updateLeaveStatus = async (req, res) => {
    try {
        const { status, remarks } = req.body;

        const leave = await Leave.findById(req.params.id).populate('employee', 'name role');

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found',
            });
        }

        if (leave.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Leave request has already been ${leave.status}`,
            });
        }

        // Role-based approval checks
        if (req.user.role === 'manager') {
            // Manager cannot approve their own leave
            if (leave.employee._id.toString() === req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'You cannot approve your own leave request',
                });
            }
            // Manager can only approve employee leaves
            if (leave.employee.role !== 'employee') {
                return res.status(403).json({
                    success: false,
                    message: 'Managers can only approve employee leave requests',
                });
            }
        }

        leave.status = status;
        leave.approvedBy = req.user._id;
        leave.remarks = remarks || '';

        // If approved, deduct from leave balance
        if (status === 'approved') {
            const employee = await User.findById(leave.employee._id);
            if (employee) {
                const days = leave.days;
                const balanceKey = leave.leaveType;
                if (employee.leaveBalance[balanceKey] >= days) {
                    employee.leaveBalance[balanceKey] -= days;
                    await employee.save();
                }
            }
        }

        await leave.save();
        await leave.populate('employee', 'name email department');
        await leave.populate('approvedBy', 'name');

        // Notify the applicant
        try {
            await Notification.create({
                userId: leave.employee._id,
                message: `Your leave request has been ${status}.${remarks ? ' Remarks: ' + remarks : ''}`,
                type: 'leave',
                relatedId: leave._id,
            });
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        res.json({
            success: true,
            message: `Leave request ${status}`,
            leave,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Delete a leave request (only pending, by employee)
// @route   DELETE /api/leaves/:id
// @access  Employee
const deleteLeave = async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found',
            });
        }

        if (leave.employee.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this leave request',
            });
        }

        if (leave.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Can only delete pending leave requests',
            });
        }

        await leave.deleteOne();

        res.json({
            success: true,
            message: 'Leave request deleted',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus,
    deleteLeave,
};
