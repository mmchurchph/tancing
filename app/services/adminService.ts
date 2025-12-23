import { v4 as uuidv4 } from 'uuid';

import { AdminDocument } from '@/types/admin';
import { generateCode } from '@/lib/utils';
import { AdminModel } from '@/models/Admin';

export const adminService = {
  /**
   * createAdmin
   * This creates a new Admin document
   * @param name The name for the new Admin
   * @returns The created Admin document
   */
  createAdmin: async (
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
  },

  /**
   * deleteAdmin
   * This deletes an Admin document
   * @param adminId The UUID for the Admin document
   * @returns The deleted Admin document
   */
  deleteAdmin: async (adminId: string): Promise<AdminDocument | null> => {
    return await AdminModel.findOneAndDelete({ adminId });
  },

  /**
   * getAdmins
   * This fetches all the Admin documents
   * @returns All the Admin documents
   */
  getAdmins: async (): Promise<AdminDocument[]> => {
    return await AdminModel.find({});
  },

  /**
   * updateAdmin
   * This updates an Admin document
   * @param adminId The UUID for the Admin document
   * @param data Document object with updated properties
   * @returns The updated Admin document
   */
  updateAdmin: async (
    adminId: string,
    data: Partial<AdminDocument>
  ): Promise<AdminDocument | null> => {
    return await AdminModel.findOneAndUpdate(
      { adminId },
      { ...data },
      { new: true }
    );
  },
};
