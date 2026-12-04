import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface ICaseNote extends Document {
  caseId: Types.ObjectId;
  counsellorId?: Types.ObjectId | null;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CaseNoteSchema = new Schema<ICaseNote>(
  {
    caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, index: true },
    counsellorId: { type: Schema.Types.ObjectId, ref: 'Counsellor', default: null },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export const CaseNote: Model<ICaseNote> =
  mongoose.models.CaseNote || mongoose.model<ICaseNote>('CaseNote', CaseNoteSchema);
