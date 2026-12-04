import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IUser extends Document {
  externalId: string;
  email?: string;
  passwordHash?: string | null;
  phone?: string;
  name: string;
  age?: number;
  language?: string;
  caseId?: Types.ObjectId | null;
  consentGiven: boolean;
  consentDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, default: null },
    phone: { type: String, unique: true, sparse: true, trim: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number },
    language: { type: String },
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', default: null },
    consentGiven: { type: Boolean, default: false },
    consentDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
