import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IDomainScore {
  domain: string;
  score: number;
}

export interface ICheckIn extends Document {
  userId: Types.ObjectId;
  caseId?: Types.ObjectId | null;
  mode: 'questionnaire' | 'voice';
  mood?: string | null;
  domainScores: IDomainScore[];
  answers?: Record<string, unknown> | null;
  rawScore: number;
  wellbeingScore: number;
  riskScore: number;
  riskLevel: 'stable' | 'moderate' | 'high' | 'critical';
  durationSeconds?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const DomainScoreSubSchema = new Schema<IDomainScore>(
  {
    domain: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 10 },
  },
  { _id: false }
);

const CheckInSchema = new Schema<ICheckIn>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', default: null, index: true },
    mode: { type: String, enum: ['questionnaire', 'voice'], required: true },
    mood: { type: String, default: null },
    domainScores: { type: [DomainScoreSubSchema], default: [] },
    answers: { type: Schema.Types.Mixed, default: null },
    rawScore: { type: Number, required: true },
    wellbeingScore: { type: Number, required: true },
    riskScore: { type: Number, required: true },
    riskLevel: {
      type: String,
      enum: ['stable', 'moderate', 'high', 'critical'],
      required: true,
    },
    durationSeconds: { type: Number, default: null },
  },
  { timestamps: true }
);

export const CheckIn: Model<ICheckIn> =
  mongoose.models.CheckIn || mongoose.model<ICheckIn>('CheckIn', CheckInSchema);
