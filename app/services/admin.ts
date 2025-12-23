import { v4 as uuidv4 } from 'uuid';

import { AdminDocument } from '@/types/admin';
import { generateCode } from '@/lib/utils';
import { AdminModel } from '@/models/Admin';

/**
 * Creates a new admin document.
 * @param payload - Partial admin data.
 * @returns The created admin document.
 */
export const createAdmin = async (
  payload: Partial<AdminDocument>
): Promise<AdminDocument> => {
  const now = new Date();

  const data: Partial<AdminDocument> = {
    ...payload,
    adminId: uuidv4(),
    code: generateCode(5),
    lastLoginAt: now,
    createdAt: now,
    updatedAt: now,
  };

  return await AdminModel.create(data);
};

/**
 * Deletes an admin document.
 * @param adminId - The UUID of the admin.
 * @returns The deleted admin document or null.
 */
export const deleteAdmin = async (
  adminId: string
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndDelete({ adminId });
};

/**
 * Retrieves all admin documents.
 * @returns Array of admin documents.
 */
export const getAdmins = async (): Promise<AdminDocument[]> => {
  return await AdminModel.find({});
};

/**
 * Updates an admin document.
 * @param adminId - The UUID of the admin.
 * @param payload - Partial admin data to update.
 * @returns The updated admin document or null.
 */
export const updateAdmin = async (
  adminId: string,
  payload: Partial<AdminDocument>
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndUpdate(
    { adminId },
    { ...payload },
    { new: true }
  );
};
