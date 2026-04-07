import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';

/**
 * Retrieves all audit documents.
 * @returns An array of audit documents.
 */
const AUDIT_LIMIT = 100;

export const getAudits = async (): Promise<AuditDocument[]> => {
  return await AuditModel.find({}).limit(AUDIT_LIMIT).sort({ createdAt: -1 });
};
