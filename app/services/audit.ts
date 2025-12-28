import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';

/**
 * Retrieves all audit documents.
 * @returns An array of audit documents.
 */
export const getAudits = async (): Promise<AuditDocument[]> => {
  return await AuditModel.find({}).limit(100).sort({ createdAt: -1 });
};
