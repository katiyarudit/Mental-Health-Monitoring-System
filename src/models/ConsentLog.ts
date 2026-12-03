import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IConsentLog extends Document {
  userId: Types.ObjectId;
  consentType: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ConsentLogSchema = new Schema<IConsentLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    consentType: { type: String, required: true },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
  },
  { timestamps: true }
);

export const ConsentLog: Model<IConsentLog> =
  mongoose.models.ConsentLog || mongoose.model<IConsentLog>('ConsentLog', ConsentLogSchema);
