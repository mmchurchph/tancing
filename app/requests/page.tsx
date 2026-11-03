'use client';

import { useCallback, useEffect, useState } from 'react';

import { ApprovalRequest, ApprovalRequestStatus } from '@mmchurchph/types';

import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';
import { ApprovalRequestWithTarget } from '@/types/approvalRequest';

import styles from './Requests.module.scss';

type ReviewStatus = Exclude<
  ApprovalRequestStatus,
  typeof ApprovalRequestStatus.Pending
>;

const formatTarget = ({ target }: ApprovalRequestWithTarget) => {
  if (!target) return 'Not found';

  const { member_name, record_type, registry_number } = target;
  const member = `${member_name} (${registry_number})`;

  return record_type ? `${record_type} Record: ${member}` : member;
};

const Requests = () => {
  const [requests, setRequests] = useState<ApprovalRequestWithTarget[] | null>(
    null,
  );
  const [requestToApprove, setRequestToApprove] =
    useState<ApprovalRequestWithTarget | null>(null);
  const [requestToReject, setRequestToReject] =
    useState<ApprovalRequestWithTarget | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { fetchGetList, fetchPatch, isLoading } = useFetch();

  const fetchRequests = useCallback(
    () =>
      fetchGetList<ApprovalRequestWithTarget>(API_URLS.APPROVAL_REQUESTS).then(
        setRequests,
      ),
    [fetchGetList],
  );

  const reviewRequest = useCallback(
    async (request_id: string, status: ReviewStatus) => {
      const reviewedRequest = await fetchPatch<ApprovalRequest>(
        `${API_URLS.APPROVAL_REQUESTS}/${request_id}`,
        { status },
      );

      if (reviewedRequest) {
        setRequests(
          prev =>
            prev?.filter(request => request.request_id !== request_id) ?? null,
        );
        return;
      }

      const verb = status === ApprovalRequestStatus.Approved ? 'approve' : 'reject';

      setErrorMessage(
        `Failed to ${verb} request. It may have been cancelled, or its target may no longer exist.`,
      );
      fetchRequests();
    },
    [fetchPatch, fetchRequests],
  );

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <div className={styles.requests}>
      <h1>Requests</h1>
      <div className={styles.tableHeader}>
        <p className={styles.shortHeader}>REQUESTED BY</p>
        <p className={styles.shortHeader}>ACTION</p>
        <p>TARGET</p>
        <p>REASON</p>
        <p className={styles.shortHeader}>DATE</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {isLoading && requests === null && <p>Loading...</p>}
        {!isLoading && requests && requests.length === 0 && (
          <p>No pending requests.</p>
        )}
        {requests &&
          requests.map(request => (
            <div className={styles.item} key={request.request_id}>
              <p className={styles.shortValue}>{request.admin_name}</p>
              <p className={styles.shortValue}>{request.action}</p>
              <p>{formatTarget(request)}</p>
              <p>{request.reason}</p>
              <p className={styles.shortValue}>
                {formatDateISO(request.createdAt)}
              </p>
              <div className={styles.actions}>
                <button
                  onClick={() => setRequestToApprove(request)}
                  disabled={isLoading || !request.target}>
                  Approve
                </button>
                <button
                  onClick={() => setRequestToReject(request)}
                  disabled={isLoading}>
                  Reject
                </button>
              </div>
            </div>
          ))}
      </div>
      <ConfirmModal
        isOpen={!!requestToApprove}
        confirmLabel="Approve"
        onClose={() => setRequestToApprove(null)}
        onConfirm={() =>
          requestToApprove &&
          reviewRequest(
            requestToApprove.request_id,
            ApprovalRequestStatus.Approved,
          )
        }>
        <div className={styles.reviewModal}>
          <p>Are you sure you want to approve this {requestToApprove?.action} request:</p>
          <p>{requestToApprove && formatTarget(requestToApprove)}</p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!requestToReject}
        confirmLabel="Reject"
        onClose={() => setRequestToReject(null)}
        onConfirm={() =>
          requestToReject &&
          reviewRequest(
            requestToReject.request_id,
            ApprovalRequestStatus.Rejected,
          )
        }>
        <div className={styles.reviewModal}>
          <p>Are you sure you want to reject this {requestToReject?.action} request:</p>
          <p>{requestToReject && formatTarget(requestToReject)}</p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!errorMessage}
        isError
        onClose={() => setErrorMessage(null)}>
        <p>{errorMessage}</p>
      </ConfirmModal>
    </div>
  );
};

export default Requests;
