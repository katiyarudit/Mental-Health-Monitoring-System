import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICounsellor extends Document {
  externalId?: string;
  email: string;
  passwordHash: string;
  name: string;
  title?: string;
  city?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CounsellorSchema = new Schema<ICounsellor>(
  {
    externalId: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    title: { type: String },
    city: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Counsellor: Model<ICounsellor> =
  mongoose.models.Counsellor || mongoose.model<ICounsellor>('Counsellor', CounsellorSchema);
