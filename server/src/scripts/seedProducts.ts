import mongoose from 'mongoose';
import { State, Manufacturer, Product } from '../models';
import manufacturersData from '../../seeds/manufacturers.json';
import productsData from '../../seeds/products.json';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer-cert-db';

async function seedProducts() {
    try {
        console.log('🌱 Seeding Manufacturers and Products...');
        await mongoose.connect(MONGODB_URI);
        console.log('📦 Connected to MongoDB');

        // Get AP state ID
        const states = await State.find({});
        const stateMap = new Map<string, mongoose.Types.ObjectId>();
        states.forEach(s => stateMap.set(s.code, s._id));
        const apStateId = stateMap.get('AP');

        // Clear existing data
        await Manufacturer.deleteMany({});
        await Product.deleteMany({});
        console.log('  ✓ Cleared existing manufacturers and products');

        // Seed Manufacturers
        console.log('\n🏭 Seeding Manufacturers...');
        const mfgMap = new Map<string, mongoose.Types.ObjectId>();
        for (const unit of manufacturersData as any[]) {
            const result = await Manufacturer.create({
                name: unit.name,
                address: unit.address,
                premises: [{
                    locationName: unit.name,
                    address: unit.address,
                    licenseNo: unit.licenseNo,
                    licenseValidUntil: new Date(unit.validUpto),
                    licensingAuthority: unit.licensingAuthority
                }],
                serialNo: unit.serialNo,
                productRangeDescription: unit.productRangeDescription,
                dateOfIssue: new Date(unit.dateOfIssue),
                validUpto: unit.validUpto,
                isOwnUnit: unit.isOwnUnit
            });
            mfgMap.set(unit.name, result._id);
            console.log(`  ✓ ${unit.name}`);
        }

        // Seed Products
        console.log('\n📦 Seeding Products...');
        for (const product of productsData as any[]) {
            const manufacturerId = mfgMap.get(product.manufacturerName);
            if (!manufacturerId) {
                console.log(`  ⚠ Skipping ${product.tradeName} - manufacturer not found`);
                continue;
            }

            await Product.create({
                name: product.commonName,
                tradeName: product.tradeName,
                description: product.commonName,
                registrationNo: product.cibRegNo,
                cibRegNo: product.cibRegNo,
                cibValidUntil: new Date('2028-12-31'),
                activeIngredient: product.commonName.split(' ')[0],
                formulation: product.commonName,
                isOwnManufacture: product.isOwnManufacture,
                manufacturerId,
                premiseLocationName: product.manufacturerName,
                authorisedStates: apStateId ? [apStateId] : [],
                validUntil: new Date('2028-12-31'),
                isActive: true,
                serialNo: product.serialNo,
                commonName: product.commonName,
                cibDateOfIssue: new Date(product.cibDateOfIssue),
                mfgLicenseNo: product.mfgLicenseNo,
                mfgLicenseDateOfIssue: new Date(product.mfgLicenseDateOfIssue),
                marketedBySection: product.marketedBySection,
                talukDistrict: product.talukDistrict
            });
            console.log(`  ✓ ${product.tradeName} (${product.commonName})`);
        }

        console.log(`\n✅ Seeded ${manufacturersData.length} manufacturers and ${productsData.length} products`);

    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
    }
}

seedProducts();
