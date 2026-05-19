import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
  name: string;
  email: string;
  company?: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost';
  source: 'website' | 'instagram' | 'referral';
  value: number;
  score: number;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  company: { type: String },
  status: { type: String, enum: ['new', 'contacted', 'qualified', 'lost'], default: 'new' },
  source: { type: String, enum: ['website', 'instagram', 'referral'], required: true },
  value: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  notes: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export default mongoose.model<ILead>('Lead', LeadSchema);
