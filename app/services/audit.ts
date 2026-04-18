import { AuditDocument, AuditModel } from '@mmchurchph/models';

/**
 * Retrieves all audit documents.
 * @returns An array of audit documents.
 */
const AUDIT_LIMIT = 100;

export const getAudits = async (): Promise<AuditDocument[]> => {
  return await AuditModel.find({}).limit(AUDIT_LIMIT).sort({ createdAt: -1 });
};
