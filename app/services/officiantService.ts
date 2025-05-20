import { v4 as uuidv4 } from 'uuid';

import { OfficiantDocument } from '@/interfaces/officiant';
import { OfficiantModel } from '@/models/Officiant';

export const officiantService = {
  /**
   * createOfficiant
   * This creates a new Officiant document
   * @param [obj.title] The title for the new Officiant
   * @param obj.firstName The first name of the Officiant
   * @param obj.middleName The middle name of the Officiant
   * @param obj.lastName The last name of the Officiant
   * @returns The created Officiant document
   */
  createOfficiant: async ({
    title,
    firstName,
    middleName,
    lastName,
  }: Partial<OfficiantDocument>): Promise<OfficiantDocument> => {
    const now = new Date();

    const data: Partial<OfficiantDocument> = {
      officiantId: uuidv4(),
      ...(title && { title }),
      firstName,
      middleName,
      lastName,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    return await OfficiantModel.create(data);
  },

  /**
   * deleteOfficiant
   * This deletes an Officiant document
   * @param officiantId The UUID for the Officiant document
   * @returns The deleted Officiant document
   */
  deleteOfficiant: async (
    officiantId: string
  ): Promise<OfficiantDocument | null> => {
    return await OfficiantModel.findOneAndDelete({ officiantId });
  },

  /**
   * getOfficiants
   * This fetches all the Officiant documents
   * @returns All the Officiant documents
   */
  getOfficiants: async (): Promise<OfficiantDocument[]> => {
    return await OfficiantModel.find({});
  },

  /**
   * updateOfficiant
   * This updates an Officiant document
   * @param officiantId The UUID for the Officiant document
   * @param data Document object with updated properties
   * @returns The updated Officiant document
   */
  updateOfficiant: async (
    officiantId: string,
    data: Partial<OfficiantDocument>
  ): Promise<OfficiantDocument | null> => {
    return await OfficiantModel.findOneAndUpdate(
      { officiantId },
      { ...data },
      { new: true }
    );
  },
};
