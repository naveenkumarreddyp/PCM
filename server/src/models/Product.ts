import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProduct extends Document {
    _id: Types.ObjectId;
    name: string;
    tradeName: string;
    description: string;
    registrationNo: string;
    cibRegNo: string;
    cibValidUntil: Date;
    activeIngredient: string;
    formulation: string;
    isOwnManufacture: boolean;
    manufacturerId: Types.ObjectId;
    premiseLocationName: string;
    authorisedStates: Types.ObjectId[];
    validUntil: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
    name: { type: String, required: true },
    tradeName: { type: String, required: true },
    description: { type: String, default: '' },
    registrationNo: { type: String, required: true },
    cibRegNo: { type: String, default: '' },
    cibValidUntil: { type: Date },
    activeIngredient: { type: String, default: '' },
    formulation: { type: String, default: '' },
    isOwnManufacture: { type: Boolean, default: true },
    manufacturerId: { type: Schema.Types.ObjectId, ref: 'Manufacturer', required: true },
    premiseLocationName: { type: String, required: true },
    authorisedStates: [{ type: Schema.Types.ObjectId, ref: 'State' }],
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Index for filtering products by authorised states
ProductSchema.index({ authorisedStates: 1 });
ProductSchema.index({ manufacturerId: 1 });
ProductSchema.index({ cibValidUntil: 1 });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
