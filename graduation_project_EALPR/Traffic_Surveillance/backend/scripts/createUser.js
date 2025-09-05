const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config(); 


mongoose.connect(process.env.MONGODB_URI );

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
    console.log('✅ Connected to MongoDB');

    const User = mongoose.model('users', new mongoose.Schema({ 
        email: { type: String, unique: true },
        password: String 
    }));

    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const plainPassword = process.env.ADMIN_PASSWORD || 'TempPass123!';

    // Validate password strength
    if (plainPassword.length < 8) {
        console.error('❌ Password must be at least 8 characters long.');
        process.exit(1);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        console.log(`⚠️ User "${email}" already exists. Exiting.`);
        process.exit(0);
    }

    // Hash password and save
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const user = new User({ email, password: hashedPassword });
    await user.save();

    console.log(`✅ Admin user created: ${email}`);
    console.log(`⚠️ Change the default password immediately!`);
    process.exit(0);
});