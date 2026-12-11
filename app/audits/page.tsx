'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  Audit,
  formatManilaDateISO,
  formatManilaTime,
  Page,
} from '@mmchurchph/core';

import { ErrorModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { FetchResult, useFetch } from '@/hooks';

import styles from './Audits.module.scss';

const PAGE_SIZE = 20;

/** Lists audit logs, newest first, a page at a time. */
const Audits = () => {
  const [audits, setAudits] = useState<Audit[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { fetchGet, isLoading } = useFetch();

  const fetchAudits = useCallback(
    (skip: number) =>
      fetchGet<Page<Audit>>(
        `${API_URLS.AUDITS}?limit=${PAGE_SIZE}&skip=${skip}`,
      ),
    [fetchGet],
  );

  // A page fetched from 0 replaces the list; any other page is appended
  const updateAudits = useCallback(
    (result: FetchResult<Page<Audit>>, skip: number) => {
      if (!result.ok) {
        setErrorMessage(`Failed to load audit logs. ${result.error}`);
        setAudits(prev => prev ?? []);
        return;
      }

      const { data, hasMore } = result.data;

      setAudits(prev => (skip === 0 ? data : [...(prev ?? []), ...data]));
      setHasMore(hasMore);
    },
    [],
  );

  useEffect(() => {
    fetchAudits(0).then(result => updateAudits(result, 0));
  }, [fetchAudits, updateAudits]);

  const handleLoadMore = () => {
    const skip = audits?.length ?? 0;

    fetchAudits(skip).then(result => updateAudits(result, skip));
  };

  return (
    <div className={styles.audits}>
      <h1>Audit Logs</h1>
      <div className={styles.tableHeader}>
        <p className={styles.shortHeader}>ADMIN</p>
        <p className={styles.shortHeader}>ACTION</p>
        <p>TARGET</p>
        <p className={styles.shortHeader}>DATE</p>
        <p className={styles.shortHeader}>TIME (PH)</p>
        <p>LOCATION</p>
      </div>
      <div className={styles.list}>
        {isLoading && audits === null && <p>Loading...</p>}
        {!isLoading && audits && audits.length === 0 && (
          <p>No audit logs found.</p>
        )}
        {audits &&
          // Audits have no id, and the list only grows at the end, so the
          // index is a stable key
          audits.map((audit, index) => {
            const {
              admin_name,
              action,
              target_type,
              target_id,
              location,
              createdAt,
            } = audit;
            return (
              <div className={styles.item} key={index}>
                <p className={styles.shortValue}>{admin_name}</p>
                <p className={styles.shortValue}>{action}</p>
                <p>
                  {target_type
                    ? `${target_type}${target_id ? ` ID: ${target_id}` : ''}`
                    : '—'}
                </p>
                <p className={styles.shortValue}>
                  {formatManilaDateISO(createdAt) ?? '—'}
                </p>
                <p className={styles.shortValue}>
                  {formatManilaTime(createdAt) ?? '—'}
                </p>
                <p>{location}</p>
              </div>
            );
          })}
      </div>
      {hasMore && audits !== null && audits.length > 0 && (
        <button
          className={styles.loadMore}
          disabled={isLoading}
          onClick={handleLoadMore}>
          {isLoading ? 'Loading...' : 'Load More'}
        </button>
      )}
      <ErrorModal
        message={errorMessage}
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
};

export default Audits;
