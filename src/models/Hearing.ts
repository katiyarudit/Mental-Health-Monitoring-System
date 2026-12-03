import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IHearing extends Document {
  caseId: Types.ObjectId;
  hearingDate: Date;
  hearingType?: string | null;
  court?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const HearingSchema = new Schema<IHearing>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    hearingDate: { type: Date, required: true },
    hearingType: { type: String, default: null },
    court: { type: String, default: null },
    notes: { type: String, default: null },
  },
  { timestamps: true }
);

export const Hearing: Model<IHearing> =
  mongoose.models.Hearing || mongoose.model<IHearing>('Hearing', HearingSchema);
