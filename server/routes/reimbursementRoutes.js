const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
    applyReimbursement,
    getMyReimbursements,
    getAllReimbursements,
    updateReimbursementStatus,
} = require('../controllers/reimbursementController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { reimbursementValidation, reimbursementStatusValidation } = require('../middleware/validate');

// Multer config for bill uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|pdf/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) return cb(null, true);
        cb(new Error('Only JPG, PNG, and PDF files are allowed'));
    },
});

router.post('/', protect, authorize('employee', 'manager'), upload.single('bill'), reimbursementValidation, applyReimbursement);
router.get('/', protect, getMyReimbursements);
router.get('/all', protect, authorize('manager', 'admin'), getAllReimbursements);
router.put('/:id', protect, authorize('manager', 'admin'), reimbursementStatusValidation, updateReimbursementStatus);

module.exports = router;
