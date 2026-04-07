import { v4 as uuidv4 } from 'uuid';

import { OfficiantDocument } from '@/types/officiant';
import { OfficiantModel } from '@/models/Officiant';

/**
 * Creates a new officiant document.
 * @param title - Optional title.
 * @param firstName - First name.
 * @param middleName - Middle name.
 * @param lastName - Last name.
 * @returns The created officiant document.
 */
export const createOfficiant = async ({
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
    ...(middleName && { middleName }),
    lastName,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  return await OfficiantModel.create(data);
};

/**
 * Deletes an officiant document.
 * @param officiantId - The UUID of the officiant.
 * @returns The deleted officiant document or null.
 */
export const deleteOfficiant = async (
  officiantId: string
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOneAndDelete({ officiantId });
};

/**
 * Retrieves all officiant documents.
 * @returns Array of officiant documents.
 */
export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({});
};

/**
 * Updates an officiant document.
 * @param officiantId - The UUID of the officiant.
 * @param data - Partial officiant data to update.
 * @returns The updated officiant document or null.
 */
export const updateOfficiant = async (
  officiantId: string,
  data: Partial<OfficiantDocument>
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOneAndUpdate(
    { officiantId },
    { ...data, updatedAt: new Date() },
    { returnDocument: 'after' }
  );
};
