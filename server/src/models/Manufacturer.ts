import mongoose, { Schema, Document } from 'mongoose';

export interface IManufacturingPremise {
    locationName: string;
    address: string;
    licenseNo: string;
}

export interface IManufacturer extends Document {
    name: string;
    regdOffice: string;
    localOffice: string;
    manufacturingPremises: IManufacturingPremise[];
}

const ManufacturingPremiseSchema = new Schema<IManufacturingPremise>({
    locationName: { type: String, required: true },
    address: { type: String, required: true },
    licenseNo: { type: String, required: true },
});

const ManufacturerSchema = new Schema<IManufacturer>({
    name: { type: String, required: true },
    regdOffice: { type: String, required: true },
    localOffice: { type: String, required: true },
    manufacturingPremises: [ManufacturingPremiseSchema],
}, { timestamps: true });

export const Manufacturer = mongoose.model<IManufacturer>('Manufacturer', ManufacturerSchema);
