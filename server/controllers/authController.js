const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
    try {
        const { name, email, password, role, department } = req.body;

        // Block admin role from registration
        if (role === 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Admin accounts cannot be created via registration',
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists',
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role || 'employee',
            department: department || 'General',
            isApproved: false,
        });

        // Notify the appropriate approver
        try {
            if (user.role === 'manager') {
                // Notify admin
                const admins = await User.find({ role: 'admin' });
                for (const admin of admins) {
                    await Notification.create({
                        userId: admin._id,
                        message: `New manager registration: ${user.name} is awaiting approval.`,
                        type: 'account',
                        relatedId: user._id,
                    });
                }
            } else {
                // Notify all managers
                const managers = await User.find({ role: 'manager', isApproved: true });
                for (const mgr of managers) {
                    await Notification.create({
                        userId: mgr._id,
                        message: `New employee registration: ${user.name} is awaiting approval.`,
                        type: 'account',
                        relatedId: user._id,
                    });
                }
                // Also notify admin
                const admins = await User.find({ role: 'admin' });
                for (const admin of admins) {
                    await Notification.create({
                        userId: admin._id,
                        message: `New employee registration: ${user.name} is awaiting approval.`,
                        type: 'account',
                        relatedId: user._id,
                    });
                }
            }
        } catch (notifError) {
            console.error('Notification error:', notifError.message);
        }

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                leaveBalance: user.leaveBalance,
                isApproved: user.isApproved,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email – no account found',
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password',
            });
        }

        const token = generateToken(user._id);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                leaveBalance: user.leaveBalance,
                isApproved: user.isApproved,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                leaveBalance: user.leaveBalance,
                isApproved: user.isApproved,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message,
        });
    }
};

module.exports = { register, login, getMe };
