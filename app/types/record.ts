import { RecordType } from '@/constants/records';

export interface RecordSummary {
  member_id: string;
  record_id: string;
  record_type: RecordType;
}
