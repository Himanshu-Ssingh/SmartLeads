import { ActivityLog } from '../models/ActivityLog.ts';

export const logActivity = async (leadId: string, userId: string, userName: string, action: string, details?: string) => {
  try {
    await ActivityLog.create({
      leadId,
      userId,
      userName,
      action,
      details
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
