import mongoose, { Schema, Document } from 'mongoose';

export type RequestStatus =
    | 'DRAFT'
    | 'PENDING_STATE'
    | 'APPROVED_STATE'
    | 'PENDING_MKT'
    | 'APPROVED_FINAL'
    | 'CERT_READY'
    | 'DISPATCHED'
    | 'REJECTED';

export interface IApproval {
    stage: 'STATE' | 'MARKETING';
    approver: {
        userId: mongoose.Types.ObjectId;
        name: string;
        role: string;
    };
    decision: 'APPROVED' | 'REJECTED';
    comments?: string;
    timestamp: Date;
}

export interface IDealerSnapshot {
    _id: mongoose.Types.ObjectId;
    name: string;
    firmName: string;
    address: string;
    email: string;
    districtName: string;
    licenseNo: string;
}

export interface IProductSnapshot {
    productId: mongoose.Types.ObjectId;
    name: string;
    tradeName: string;
    cibRegNo: string;
    mfgUnit: {
        name: string;
        licenceNo: string;
    };
}

export interface ICertificateRequest extends Document {
    _id: mongoose.Types.ObjectId;
    requestNo: string;
    dealer: IDealerSnapshot;
    products: IProductSnapshot[];
    territory: {
        stateId: mongoose.Types.ObjectId;
        stateName: string;
        districtId: mongoose.Types.ObjectId;
        districtName: string;
    };
    validity: {
        from: Date;
        until: Date;
    };
    status: RequestStatus;
    approvals: IApproval[];
    certificateId?: mongoose.Types.ObjectId;
    rejectionReason?: string;
    createdBy: {
        userId: mongoose.Types.ObjectId;
        name: string;
        role: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const approvalSchema = new Schema<IApproval>(
    {
        stage: { type: String, enum: ['STATE', 'MARKETING'], required: true },
        approver: {
            userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            name: { type: String, required: true },
            role: { type: String, required: true },
        },
        decision: { type: String, enum: ['APPROVED', 'REJECTED'], required: true },
        comments: { type: String },
        timestamp: { type: Date, default: Date.now },
    },
    { _id: false }
);

const certificateRequestSchema = new Schema<ICertificateRequest>(
    {
        requestNo: { type: String, required: true, unique: true },
        dealer: {
            _id: { type: Schema.Types.ObjectId, required: true },
            name: { type: String, required: true },
            firmName: { type: String, required: true },
            address: { type: String, required: true },
            email: { type: String, required: true },
            districtName: { type: String, required: true },
            licenseNo: { type: String, required: true },
        },
        products: [{
            productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
            name: { type: String, required: true },
            tradeName: { type: String, required: true },
            cibRegNo: { type: String, required: true },
            mfgUnit: {
                name: { type: String, required: true },
                licenceNo: { type: String, required: true },
            },
        }],
        territory: {
            stateId: { type: Schema.Types.ObjectId, ref: 'State', required: true },
            stateName: { type: String, required: true },
            districtId: { type: Schema.Types.ObjectId, ref: 'District', required: true },
            districtName: { type: String, required: true },
        },
        validity: {
            from: { type: Date, required: true },
            until: { type: Date, required: true },
        },
        status: {
            type: String,
            enum: ['DRAFT', 'PENDING_STATE', 'APPROVED_STATE', 'PENDING_MKT',
                'APPROVED_FINAL', 'CERT_READY', 'DISPATCHED', 'REJECTED'],
            default: 'DRAFT',
        },
        approvals: [approvalSchema],
        certificateId: { type: Schema.Types.ObjectId, ref: 'Certificate' },
        rejectionReason: { type: String },
        createdBy: {
            userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            name: { type: String, required: true },
            role: { type: String, required: true },
        },
    },
    { timestamps: true }
);

// Indexes for approval queue and filtering
certificateRequestSchema.index({ status: 1, 'territory.stateId': 1 });
certificateRequestSchema.index({ 'territory.districtId': 1, createdAt: -1 });
certificateRequestSchema.index({ 'createdBy.userId': 1 });

export const CertificateRequest = mongoose.model<ICertificateRequest>('CertificateRequest', certificateRequestSchema);
