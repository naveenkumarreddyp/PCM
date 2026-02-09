import mongoose, { Schema, Document } from 'mongoose';

export interface IDistrict extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    stateId: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const districtSchema = new Schema<IDistrict>(
    {
        name: { type: String, required: true },
        stateId: { type: Schema.Types.ObjectId, ref: 'State', required: true },
    },
    { timestamps: true }
);

// Compound index for unique district name within a state
districtSchema.index({ name: 1, stateId: 1 }, { unique: true });

export const District = mongoose.model<IDistrict>('District', districtSchema);
