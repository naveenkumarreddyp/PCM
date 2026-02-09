import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'ADMIN' | 'DISTRICT_MANAGER' | 'STATE_MANAGER' | 'MARKETING_MANAGER';

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string; // In production, this would be hashed
    role: UserRole;
    stateId?: mongoose.Types.ObjectId;
    districtId?: mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        role: {
            type: String,
            enum: ['ADMIN', 'DISTRICT_MANAGER', 'STATE_MANAGER', 'MARKETING_MANAGER'],
            required: true
        },
        stateId: { type: Schema.Types.ObjectId, ref: 'State' },
        districtId: { type: Schema.Types.ObjectId, ref: 'District' },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ stateId: 1 });
userSchema.index({ districtId: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
