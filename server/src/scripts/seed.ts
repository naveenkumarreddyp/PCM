import mongoose from 'mongoose';
import { State, District, Dealer, User, Manufacturer, Product } from '../models';
import statesData from '../../seeds/states.json';
import districtsData from '../../seeds/districts.json';
import dealersData from '../../seeds/dealers.json';
import usersData from '../../seeds/users.json';
import manufacturersData from '../../seeds/manufacturers.json';
import productsData from '../../seeds/products.json';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer-cert-db';

async function clearDatabase() {
    console.log('🗑️ Clearing existing data...');
    await State.deleteMany({});
    await District.deleteMany({});
    await Manufacturer.deleteMany({});
    await Product.deleteMany({});
    await Dealer.deleteMany({});
    await User.deleteMany({});
    console.log('  ✓ Database cleared');
}

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seed for Amar Agri Science...');
        await mongoose.connect(MONGODB_URI);
        console.log('📦 Connected to MongoDB');

        // Clear existing data first
        await clearDatabase();

        // 1. Seed States
        console.log('\n📍 Seeding States...');
        const stateMap = new Map<string, mongoose.Types.ObjectId>();
        for (const state of statesData) {
            const result = await State.findOneAndUpdate(
                { code: state.code },
                { $set: state },
                { upsert: true, new: true }
            );
            stateMap.set(state.code, result._id);
            console.log(`  ✓ ${state.name} (${state.code})`);
        }
        console.log(`  Total: ${statesData.length} states`);

        // 2. Seed Districts
        console.log('\n🏙️ Seeding Districts...');
        const districtMap = new Map<string, mongoose.Types.ObjectId>();
        for (const district of districtsData) {
            const stateId = stateMap.get(district.stateCode);
            if (!stateId) {
                console.log(`  ⚠ Skipping ${district.name} - state ${district.stateCode} not found`);
                continue;
            }
            const result = await District.findOneAndUpdate(
                { name: district.name, stateId },
                { $set: { name: district.name, stateId } },
                { upsert: true, new: true }
            );
            districtMap.set(district.name, result._id);
        }
        console.log(`  Total: ${districtsData.length} districts`);

        // 3. Seed Manufacturers (matching PC_Tables format)
        console.log('\n🏭 Seeding Manufacturers...');
        const mfgUnitMap = new Map<string, mongoose.Types.ObjectId>();
        for (const unit of manufacturersData as any[]) {
            const result = await Manufacturer.findOneAndUpdate(
                { name: unit.name },
                {
                    $set: {
                        name: unit.name,
                        address: unit.address,
                        premises: [{
                            locationName: unit.name,
                            address: unit.address,
                            licenseNo: unit.licenseNo,
                            licenseValidUntil: new Date(unit.validUpto),
                            licensingAuthority: unit.licensingAuthority
                        }],
                        // Additional fields for certificate
                        serialNo: unit.serialNo,
                        productRangeDescription: unit.productRangeDescription,
                        dateOfIssue: new Date(unit.dateOfIssue),
                        validUpto: unit.validUpto,
                        isOwnUnit: unit.isOwnUnit
                    }
                },
                { upsert: true, new: true }
            );
            mfgUnitMap.set(unit.name, result._id);
            console.log(`  ✓ ${unit.name}`);
        }
        console.log(`  Total: ${manufacturersData.length} manufacturers`);

        // 4. Seed Products (matching PC_Tables Table 2 format)
        console.log('\n📦 Seeding Products...');
        for (const product of productsData as any[]) {
            const manufacturerId = mfgUnitMap.get(product.manufacturerName);
            if (!manufacturerId) {
                console.log(`  ⚠ Skipping ${product.tradeName} - manufacturer ${product.manufacturerName} not found`);
                continue;
            }

            // Get all AP state ID
            const apStateId = stateMap.get('AP');
            const authorisedStates = apStateId ? [apStateId] : [];

            await Product.findOneAndUpdate(
                { cibRegNo: product.cibRegNo },
                {
                    $set: {
                        name: product.commonName,
                        tradeName: product.tradeName,
                        description: product.commonName,
                        registrationNo: product.cibRegNo,
                        cibRegNo: product.cibRegNo,
                        cibValidUntil: new Date('2026-12-31'),
                        activeIngredient: product.commonName.split(' ')[0],
                        formulation: product.commonName,
                        isOwnManufacture: product.isOwnManufacture,
                        manufacturerId,
                        premiseLocationName: product.manufacturerName,
                        authorisedStates,
                        validUntil: new Date('2026-12-31'),
                        isActive: true,
                        // Additional fields for certificate
                        serialNo: product.serialNo,
                        commonName: product.commonName,
                        cibDateOfIssue: new Date(product.cibDateOfIssue),
                        mfgLicenseNo: product.mfgLicenseNo,
                        mfgLicenseDateOfIssue: new Date(product.mfgLicenseDateOfIssue),
                        marketedBySection: product.marketedBySection,
                        talukDistrict: product.talukDistrict
                    }
                },
                { upsert: true, new: true }
            );
            console.log(`  ✓ ${product.tradeName} (${product.commonName})`);
        }
        console.log(`  Total: ${productsData.length} products`);

        // 5. Seed Dealers (matching PC_Tables Table 3 format)
        console.log('\n🏪 Seeding Dealers...');
        for (const dealer of dealersData as any[]) {
            const districtId = districtMap.get(dealer.district);
            if (!districtId) {
                console.log(`  ⚠ Skipping ${dealer.firmName} - district ${dealer.district} not found`);
                continue;
            }
            await Dealer.findOneAndUpdate(
                { licenseNo: dealer.licenseNo },
                {
                    $set: {
                        name: dealer.proprietor,
                        firmName: dealer.firmName,
                        address: dealer.address,
                        email: dealer.email,
                        phone: dealer.phone,
                        districtId,
                        licenseNo: dealer.licenseNo,
                        licenseValidUntil: new Date(dealer.licenseValidUntil),
                        isActive: true,
                        // Additional fields for certificate
                        serialNo: dealer.serialNo,
                        proprietor: dealer.proprietor,
                        licenseIssueDate: new Date(dealer.licenseIssueDate),
                        premisesAddress: dealer.premisesAddress
                    }
                },
                { upsert: true, new: true }
            );
            console.log(`  ✓ ${dealer.firmName} (${dealer.proprietor})`);
        }
        console.log(`  Total: ${dealersData.length} dealers`);

        // 6. Seed Users
        console.log('\n👥 Seeding Users...');
        for (const user of usersData as any[]) {
            const stateId = user.stateCode ? stateMap.get(user.stateCode) : undefined;
            const districtId = user.district ? districtMap.get(user.district) : undefined;

            await User.findOneAndUpdate(
                { email: user.email },
                {
                    $set: {
                        name: user.name,
                        email: user.email,
                        password: user.password,
                        role: user.role,
                        stateId,
                        districtId,
                        isActive: true
                    }
                },
                { upsert: true, new: true }
            );
            console.log(`  ✓ ${user.name} (${user.role})`);
        }
        console.log(`  Total: ${usersData.length} users`);

        console.log('\n✅ Database seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   States: ${await State.countDocuments()}`);
        console.log(`   Districts: ${await District.countDocuments()}`);
        console.log(`   Manufacturers: ${await Manufacturer.countDocuments()}`);
        console.log(`   Products: ${await Product.countDocuments()}`);
        console.log(`   Dealers: ${await Dealer.countDocuments()}`);
        console.log(`   Users: ${await User.countDocuments()}`);

    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

// Run if called directly
seedDatabase();
