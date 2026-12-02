'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  ApprovalRequest,
  ApprovalRequestStatus,
  ApprovalRequestWithTarget,
  formatManilaDateISO,
} from '@mmchurchph/core';

import { ConfirmModal, ErrorModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';

import styles from './Requests.module.scss';

type ReviewStatus = Exclude<
  ApprovalRequestStatus,
  typeof ApprovalRequestStatus.Pending
>;

const formatTarget = ({ target }: ApprovalRequestWithTarget) => {
  if (!target) return 'Not found';

  const { member_name, record_type, registry_number } = target;
  const member = registry_number
    ? `${member_name} (${registry_number})`
    : member_name;

  return record_type ? `${record_type} Record: ${member}` : member;
};

/** Lists pending approval requests for review. */
const Requests = () => {
  const [requests, setRequests] = useState<ApprovalRequestWithTarget[] | null>(
    null,
  );
  const [requestToApprove, setRequestToApprove] =
    useState<ApprovalRequestWithTarget | null>(null);
  const [requestToReject, setRequestToReject] =
    useState<ApprovalRequestWithTarget | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { fetchGet, fetchPatch, isLoading } = useFetch();

  const fetchRequests = useCallback(
    () =>
      fetchGet<ApprovalRequestWithTarget[]>(API_URLS.APPROVAL_REQUESTS).then(
        result => {
          if (!result.ok) {
            setErrorMessage(`Failed to load requests. ${result.error}`);
          }

          setRequests(result.ok ? result.data : []);
        },
      ),
    [fetchGet],
  );

  const reviewRequest = useCallback(
    async (request_id: string, status: ReviewStatus) => {
      const result = await fetchPatch<ApprovalRequest>(
        `${API_URLS.APPROVAL_REQUESTS}/${request_id}`,
        { status },
      );

      if (result.ok) {
        setRequests(
          prev =>
            prev?.filter(request => request.request_id !== request_id) ?? null,
        );
        return;
      }

      const verb =
        status === ApprovalRequestStatus.Approved ? 'approve' : 'reject';

      setErrorMessage(`Failed to ${verb} request. ${result.error}`);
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
                {formatManilaDateISO(request.createdAt) ?? '—'}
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
          <p>
            Are you sure you want to approve this {requestToApprove?.action}{' '}
            request:
          </p>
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
          <p>
            Are you sure you want to reject this {requestToReject?.action}{' '}
            request:
          </p>
          <p>{requestToReject && formatTarget(requestToReject)}</p>
        </div>
      </ConfirmModal>
      <ErrorModal
        message={errorMessage}
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
};

export default Requests;
