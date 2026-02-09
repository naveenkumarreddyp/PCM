import mongoose, { Schema, Document } from 'mongoose';

export interface IState extends Document {
    _id: mongoose.Types.ObjectId;
    code: string;
    name: string;
    templateId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const stateSchema = new Schema<IState>(
    {
        code: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        templateId: { type: Schema.Types.ObjectId, ref: 'Template' },
    },
    { timestamps: true }
);

export const State = mongoose.model<IState>('State', stateSchema);
