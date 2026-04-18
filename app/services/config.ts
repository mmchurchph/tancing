import { ConfigModel } from '@/models/config';
import { ConfigDocument } from '@/types/config';

/**
 * Creates a new config document.
 * @param payload - The partial config data to create.
 * @returns The created config document.
 */
export const createConfig = async (
  payload: Partial<ConfigDocument>,
): Promise<ConfigDocument> => {
  const now = new Date();

  const data: Partial<ConfigDocument> = {
    ...payload,
    createdAt: now,
    updatedAt: now,
  };

  return await ConfigModel.create(data);
};

/**
 * Deletes a config document by its key.
 * @param key - The key of the config to delete.
 * @returns The deleted config document or null if not found.
 */
export const deleteConfig = async (
  key: string,
): Promise<ConfigDocument | null> => {
  return await ConfigModel.findOneAndDelete({ key });
};

/**
 * Retrieves all config documents.
 * @returns An array of config documents.
 */
export const getConfigs = async (): Promise<ConfigDocument[]> => {
  return await ConfigModel.find({});
};

/**
 * Updates a config document by its key.
 * @param key - The key of the config to update.
 * @param payload - The partial config data to update.
 * @returns The updated config document or null if not found.
 */
export const updateConfig = async (
  key: string,
  payload: Partial<ConfigDocument>,
): Promise<ConfigDocument | null> => {
  return await ConfigModel.findOneAndUpdate(
    { key },
    { ...payload, updatedAt: new Date() },
    { returnDocument: 'after' },
  );
};
