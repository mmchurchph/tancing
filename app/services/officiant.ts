import { v4 as uuidv4 } from 'uuid';

import { OfficiantDocument, OfficiantModel } from '@mmchurchph/models';
import { Officiant } from '@mmchurchph/types';

export const createOfficiant = async ({
  first_name,
  middle_name,
  last_name,
}: Pick<Officiant, 'first_name' | 'middle_name' | 'last_name'>): Promise<OfficiantDocument> => {
  return await OfficiantModel.create({
    officiant_id: uuidv4(),
    first_name,
    ...(middle_name && { middle_name }),
    last_name,
    is_active: true,
  });
};

export const deleteOfficiant = async (
  officiant_id: string
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOneAndDelete({ officiant_id });
};

export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({});
};

export const updateOfficiant = async (
  officiant_id: string,
  data: Partial<Officiant>
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOneAndUpdate(
    { officiant_id },
    data,
    { returnDocument: 'after' }
  );
};
