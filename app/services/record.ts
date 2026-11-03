import { BaptismModel, ConfirmationModel } from '@mmchurchph/models';
import { Baptism, Confirmation } from '@mmchurchph/types';

import { RecordType } from '@/constants/records';
import { RecordSummary } from '@/types/record';

const toRecordSummary = (
  { member_id, record_id }: Pick<Baptism, 'member_id' | 'record_id'>,
  record_type: RecordType,
): RecordSummary => ({ member_id, record_id, record_type });

export const getRecordSummaries = async (
  record_ids: string[],
): Promise<RecordSummary[]> => {
  const filter = { record_id: { $in: record_ids }, deleted_at: null };

  const [baptisms, confirmations] = await Promise.all([
    BaptismModel.find(filter).lean<Baptism[]>(),
    ConfirmationModel.find(filter).lean<Confirmation[]>(),
  ]);

  return [
    ...baptisms.map(record => toRecordSummary(record, RecordType.Baptism)),
    ...confirmations.map(record =>
      toRecordSummary(record, RecordType.Confirmation),
    ),
  ];
};

// Requests only store target_type "Record", so check both collections
export const softDeleteRecord = async (
  record_id: string,
): Promise<RecordSummary | null> => {
  const filter = { record_id, deleted_at: null };
  const update = { deleted_at: new Date() };

  const baptism = await BaptismModel.findOneAndUpdate(filter, update, {
    returnDocument: 'after',
  });

  if (baptism) return toRecordSummary(baptism, RecordType.Baptism);

  const confirmation = await ConfirmationModel.findOneAndUpdate(filter, update, {
    returnDocument: 'after',
  });

  if (confirmation) return toRecordSummary(confirmation, RecordType.Confirmation);

  return null;
};
