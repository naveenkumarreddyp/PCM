import mongoose, { Schema, Document } from 'mongoose';

export interface ITemplate extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    description: string;
    source: string; // Template content/source
    stateIds: mongoose.Types.ObjectId[];
    version: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const templateSchema = new Schema<ITemplate>(
    {
        name: { type: String, required: true },
        description: { type: String },
        source: { type: String, required: true },
        stateIds: [{ type: Schema.Types.ObjectId, ref: 'State' }],
        version: { type: Number, default: 1 },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

templateSchema.index({ isActive: 1 });
templateSchema.index({ stateIds: 1 });

export const Template = mongoose.model<ITemplate>('Template', templateSchema);
