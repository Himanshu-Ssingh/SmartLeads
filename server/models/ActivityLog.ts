import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  action: { type: String, required: true },
  details: { type: String },
}, { timestamps: true });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
