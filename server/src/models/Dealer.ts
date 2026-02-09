import mongoose, { Schema, Document } from 'mongoose';

export interface IDealer extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    firmName: string;
    address: string;
    email: string;
    phone: string;
    districtId: mongoose.Types.ObjectId;
    licenseNo: string;
    licenseValidUntil: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const dealerSchema = new Schema<IDealer>(
    {
        name: { type: String, required: true },
        firmName: { type: String, required: true },
        address: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        districtId: { type: Schema.Types.ObjectId, ref: 'District', required: true },
        licenseNo: { type: String, required: true },
        licenseValidUntil: { type: Date, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

// Index for searching dealers
dealerSchema.index({ name: 'text', firmName: 'text' });
dealerSchema.index({ districtId: 1 });
dealerSchema.index({ licenseValidUntil: 1 });

export const Dealer = mongoose.model<IDealer>('Dealer', dealerSchema);
