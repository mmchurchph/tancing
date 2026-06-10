import { AuditDocument, AuditModel } from '@mmchurchph/models';

export const getAudits = async (limit = 20, skip = 0): Promise<AuditDocument[]> => {
  return await AuditModel.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit);
};
