import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IUserProfile {
  nickname?: string;
  ageRange?: string;
  gender?: string;
  goals?: string[];
  stressors?: string[];
  sleep?: string;
  phq4?: number[];
  supportPeople?: string[];
  trustedContactName?: string;
  trustedContactPhone?: string;
  hearingDate?: string | null;
  copingPrefs?: string[];
  checkInTime?: string;
  completedAt?: string;
}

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
  /** false = signed up but has not confirmed the email code yet. Undefined on legacy accounts (treated as verified). */
  emailVerified?: boolean;
  /** Google account "sub" when the person signs in with Google. */
  googleId?: string;
  profile?: IUserProfile;
  onboardingCompleted?: boolean;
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
    emailVerified: { type: Boolean },
    googleId: { type: String, unique: true, sparse: true },
    profile: { type: Schema.Types.Mixed, default: undefined },
    onboardingCompleted: { type: Boolean },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
