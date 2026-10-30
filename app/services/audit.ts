import { AuditDocument, AuditModel } from '@mmchurchph/models';
import { Audit, AuditAction } from '@mmchurchph/types';

export const createAudit = async (
  admin: { id: string; name: string },
  action: AuditAction,
  location: string,
  extra?: Pick<Audit, 'target_type' | 'target_id' | 'details'>,
): Promise<AuditDocument> => {
  return await AuditModel.create({
    admin_id: admin.id,
    admin_name: admin.name,
    location,
    action,
    ...extra,
  });
};

export const getAudits = async (limit = 20, skip = 0): Promise<AuditDocument[]> => {
  return await AuditModel.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit);
};
