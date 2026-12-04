import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IAlert extends Document {
  caseId: Types.ObjectId;
  caseNumber: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  type: string;
  title: string;
  message: string;
  aiExplanation?: string | null;
  recommendedActions: string[];
  isRead: boolean;
  isResolved: boolean;
  resolvedBy?: Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema = new Schema<IAlert>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    caseNumber: { type: String, required: true },
    severity: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      required: true,
    },
    type: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    aiExplanation: { type: String, default: null },
    recommendedActions: { type: [String], default: [] },
    isRead: { type: Boolean, default: false },
    isResolved: { type: Boolean, default: false },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'Counsellor', default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Alert: Model<IAlert> =
  mongoose.models.Alert || mongoose.model<IAlert>('Alert', AlertSchema);
