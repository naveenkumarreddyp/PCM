import mongoose from 'mongoose';
import { District, Dealer } from '../models';
import dealersData from '../../seeds/dealers.json';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer-cert-db';

async function seedDealers() {
    try {
        console.log('🌱 Seeding Dealers...');
        await mongoose.connect(MONGODB_URI);
        console.log('📦 Connected to MongoDB');

        // Build district map
        const districts = await District.find({});
        const districtMap = new Map<string, mongoose.Types.ObjectId>();
        districts.forEach(d => districtMap.set(d.name, d._id));

        // Clear existing dealers
        await Dealer.deleteMany({});
        console.log('  ✓ Cleared existing dealers');

        // Seed Dealers
        for (const dealer of dealersData as any[]) {
            const districtId = districtMap.get(dealer.district);
            if (!districtId) {
                console.log(`  ⚠ Skipping ${dealer.firmName} - district ${dealer.district} not found`);
                continue;
            }

            await Dealer.create({
                name: dealer.proprietor,
                firmName: dealer.firmName,
                address: dealer.address,
                email: dealer.email,
                phone: dealer.phone,
                districtId,
                licenseNo: dealer.licenseNo,
                licenseValidUntil: new Date(dealer.licenseValidUntil),
                isActive: true,
                serialNo: dealer.serialNo,
                proprietor: dealer.proprietor,
                licenseIssueDate: new Date(dealer.licenseIssueDate),
                premisesAddress: dealer.premisesAddress
            });
            console.log(`  ✓ ${dealer.firmName} (${dealer.district})`);
        }

        console.log(`\n✅ Seeded ${dealersData.length} dealers`);

    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
    }
}

seedDealers();
