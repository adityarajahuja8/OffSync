const Reimbursement = require('../models/Reimbursement');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Apply for reimbursement
// @route   POST /api/reimbursements
// @access  Employee, Manager
const applyReimbursement = async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin cannot apply for reimbursement',
            });
        }

        const { amount, description } = req.body;
        const billUrl = req.file ? `/uploads/${req.file.filename}` : '';

        const reimbursement = await Reimbursement.create({
            employee: req.user._id,
            amount,
            description,
            billUrl,
        });

        await reimbursement.populate('employee', 'name email department role');

        // Notify approver
        try {
            if (req.user.role === 'manager') {
                const admins = await User.find({ role: 'admin' });
                for (const admin of admins) {
                    await Notification.create({
                        userId: admin._id,
                        message: `New reimbursement request of ₹${amount} from Manager ${req.user.name}.`,
                        type: 'reimbursement',
                        relatedId: reimbursement._id,
                    });
                }
            } else {
                const managers = await User.find({ role: 'manager', isApproved: true });
                for (const mgr of managers) {
                    await Notification.create({
                        userId: mgr._id,
                        message: `New reimbursement request of ₹${amount} from ${req.user.name}.`,
                        type: 'reimbursement',
                        relatedId: reimbursement._id,
                    });
                }
            }
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Reimbursement request submitted',
            reimbursement,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get own reimbursements
// @route   GET /api/reimbursements
// @access  Private
const getMyReimbursements = async (req, res) => {
    try {
        const reimbursements = await Reimbursement.find({ employee: req.user._id })
            .populate('approvedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: reimbursements.length, reimbursements });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get all reimbursements (for managers/admins)
// @route   GET /api/reimbursements/all
// @access  Manager, Admin
const getAllReimbursements = async (req, res) => {
    try {
        let reimbursements = await Reimbursement.find()
            .populate('employee', 'name email department role')
            .populate('approvedBy', 'name')
            .sort({ createdAt: -1 });

        // Manager can only see employee reimbursements
        if (req.user.role === 'manager') {
            reimbursements = reimbursements.filter((r) => r.employee?.role === 'employee');
        }

        res.json({ success: true, count: reimbursements.length, reimbursements });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update reimbursement status
// @route   PUT /api/reimbursements/:id
// @access  Manager, Admin
const updateReimbursementStatus = async (req, res) => {
    try {
        const { status, remarks } = req.body;

        const reimbursement = await Reimbursement.findById(req.params.id).populate('employee', 'name role');

        if (!reimbursement) {
            return res.status(404).json({ success: false, message: 'Reimbursement not found' });
        }

        if (reimbursement.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Reimbursement has already been ${reimbursement.status}`,
            });
        }

        // Role-based checks
        if (req.user.role === 'manager') {
            if (reimbursement.employee._id.toString() === req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'You cannot approve your own reimbursement',
                });
            }
            if (reimbursement.employee.role !== 'employee') {
                return res.status(403).json({
                    success: false,
                    message: 'Managers can only approve employee reimbursements',
                });
            }
        }

        reimbursement.status = status;
        reimbursement.approvedBy = req.user._id;
        reimbursement.remarks = remarks || '';
        await reimbursement.save();

        await reimbursement.populate('employee', 'name email department role');
        await reimbursement.populate('approvedBy', 'name');

        // Notify applicant
        try {
            await Notification.create({
                userId: reimbursement.employee._id,
                message: `Your reimbursement of ₹${reimbursement.amount} has been ${status}.${remarks ? ' Remarks: ' + remarks : ''}`,
                type: 'reimbursement',
                relatedId: reimbursement._id,
            });
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        res.json({
            success: true,
            message: `Reimbursement ${status}`,
            reimbursement,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = { applyReimbursement, getMyReimbursements, getAllReimbursements, updateReimbursementStatus };
