import { v4 as uuidv4 } from 'uuid';

import { AdminDocument, AdminModel } from '@mmchurchph/models';

import { generateCode } from '@/lib/utils';

export const createAdmin = async (
  payload: Partial<AdminDocument>,
): Promise<AdminDocument> => {
  const data: Partial<AdminDocument> = {
    ...payload,
    admin_id: uuidv4(),
    password: generateCode(5),
  };

  return await AdminModel.create(data);
};

export const deleteAdmin = async (
  admin_id: string,
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndDelete({ admin_id });
};

export const getAdmins = async (): Promise<AdminDocument[]> => {
  return await AdminModel.find({});
};

export const updateAdmin = async (
  admin_id: string,
  payload: Partial<AdminDocument>,
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndUpdate(
    { admin_id },
    { ...payload },
    { returnDocument: 'after' },
  );
};
