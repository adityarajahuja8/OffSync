const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Fix any existing admin users that aren't approved
        const updated = await User.updateMany(
            { role: 'admin', isApproved: { $ne: true } },
            { $set: { isApproved: true } }
        );
        if (updated.modifiedCount > 0) {
            console.log(`✅ Fixed ${updated.modifiedCount} existing admin(s) — set isApproved: true`);
        }

        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            console.log('Admin already exists:', existingAdmin.email, '| isApproved:', existingAdmin.isApproved);
            process.exit(0);
        }

        await User.create({
            name: 'Admin',
            email: 'admin@zenithhr.com',
            password: 'admin123',
            role: 'admin',
            department: 'Administration',
            isApproved: true,
        });

        console.log('✅ Admin user created successfully!');
        console.log('   Email: admin@zenithhr.com');
        console.log('   Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error.message);
        process.exit(1);
    }
};

seedAdmin();
