import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export type RiskLevelType = 'stable' | 'moderate' | 'high' | 'critical';
export type CaseStatusType = 'active' | 'monitoring' | 'resolved';
export type CaseTrendType = 'improving' | 'stable' | 'worsening';

export interface ICase extends Document {
  caseNumber: string;
  victimId?: Types.ObjectId | null;
  counsellorId?: Types.ObjectId | null;
  caseType: string;
  court?: string | null;
  riskScore: number;
  riskLevel: RiskLevelType;
  status: CaseStatusType;
  city?: string | null;
  nextHearingDate?: Date | null;
  streak: number;
  totalSessions: number;
  trend: CaseTrendType;
  createdAt: Date;
  updatedAt: Date;
}

const CaseSchema = new Schema<ICase>(
  {
    caseNumber: { type: String, required: true, unique: true, trim: true },
    victimId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    counsellorId: { type: Schema.Types.ObjectId, ref: 'Counsellor', default: null, index: true },
    caseType: { type: String, required: true, trim: true },
    court: { type: String, default: null },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },
    riskLevel: {
      type: String,
      enum: ['stable', 'moderate', 'high', 'critical'],
      default: 'stable',
    },
    status: {
      type: String,
      enum: ['active', 'monitoring', 'resolved'],
      default: 'active',
    },
    city: { type: String, default: null },
    nextHearingDate: { type: Date, default: null },
    streak: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    trend: {
      type: String,
      enum: ['improving', 'stable', 'worsening'],
      default: 'stable',
    },
  },
  { timestamps: true }
);

export const Case: Model<ICase> =
  mongoose.models.Case || mongoose.model<ICase>('Case', CaseSchema);
