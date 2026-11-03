import { ApprovalRequest, Audit } from '@mmchurchph/types';

import { RecordType } from '@/constants/records';

export interface ApprovalRequestTarget {
  member_name: string;
  record_type?: RecordType;
  registry_number: string;
}

export interface ApprovalRequestWithTarget extends ApprovalRequest {
  createdAt: Date;
  target: ApprovalRequestTarget | null;
}

export type TargetAudit = Pick<
  Audit,
  'action' | 'target_type' | 'target_id' | 'details'
>;
