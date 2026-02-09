import mongoose from 'mongoose';
import { State, District, User } from '../models';
import usersData from '../../seeds/users.json';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer-cert-db';

async function seedUsers() {
    try {
        console.log('🌱 Seeding Users...');
        await mongoose.connect(MONGODB_URI);
        console.log('📦 Connected to MongoDB');

        // Build state and district maps
        const states = await State.find({});
        const districts = await District.find({});

        const stateMap = new Map<string, mongoose.Types.ObjectId>();
        states.forEach(s => stateMap.set(s.code, s._id));

        const districtMap = new Map<string, mongoose.Types.ObjectId>();
        districts.forEach(d => districtMap.set(d.name, d._id));

        // Clear existing users
        await User.deleteMany({});
        console.log('  ✓ Cleared existing users');

        // Seed Users
        for (const user of usersData as any[]) {
            const stateId = user.stateCode ? stateMap.get(user.stateCode) : undefined;
            const districtId = user.district ? districtMap.get(user.district) : undefined;

            await User.create({
                name: user.name,
                email: user.email,
                password: user.password,
                role: user.role,
                stateId,
                districtId,
                isActive: true
            });
            console.log(`  ✓ ${user.name} (${user.role})`);
        }

        console.log(`\n✅ Seeded ${usersData.length} users`);

    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
    }
}

seedUsers();
