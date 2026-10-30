'use client';

import { useCallback, useEffect, useState } from 'react';

import { AuditDocument } from '@mmchurchph/models';

import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDateISO, formatTimeISO } from '@/lib/utils';

import styles from './Audits.module.scss';

type AuditWithTimestamps = AuditDocument & { createdAt: Date };

const PAGE_SIZE = 20;

const Audits = () => {
  const [audits, setAudits] = useState<AuditDocument[] | null>(null);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const { fetchGetList, isLoading } = useFetch();

  const fetchAudits = useCallback(
    (currentSkip: number) =>
      fetchGetList<AuditDocument>(
        `${API_URLS.AUDITS}?limit=${PAGE_SIZE}&skip=${currentSkip}`,
      ),
    [fetchGetList],
  );

  const updateAudits = useCallback(
    (results: AuditDocument[], currentSkip: number) => {
      setAudits(prev =>
        currentSkip === 0 ? results : [...(prev ?? []), ...results],
      );
      setHasMore(results.length === PAGE_SIZE);
    },
    [],
  );

  useEffect(() => {
    fetchAudits(0).then(results => updateAudits(results, 0));
  }, [fetchAudits, updateAudits]);

  const handleLoadMore = () => {
    const nextSkip = skip + PAGE_SIZE;
    setSkip(nextSkip);
    fetchAudits(nextSkip).then(results => updateAudits(results, nextSkip));
  };

  return (
    <div className={styles.audits}>
      <h1>Audit Logs</h1>
      <div className={styles.tableHeader}>
        <p className={styles.shortHeader}>ADMIN</p>
        <p className={styles.shortHeader}>ACTION</p>
        <p>TARGET</p>
        <p className={styles.shortHeader}>DATE</p>
        <p className={styles.shortHeader}>TIME</p>
        <p>LOCATION</p>
      </div>
      <div className={styles.list}>
        {isLoading && audits === null && <p>Loading...</p>}
        {!isLoading && audits && audits.length === 0 && (
          <p>No audit logs found.</p>
        )}
        {audits &&
          audits.map(audit => {
            const {
              _id,
              admin_name,
              action,
              target_type,
              target_id,
              location,
              createdAt,
            } = audit as AuditWithTimestamps;
            return (
              <div className={styles.item} key={String(_id)}>
                <p className={styles.shortValue}>{admin_name}</p>
                <p className={styles.shortValue}>{action}</p>
                <p>
                  {target_type
                    ? `${target_type}${target_id ? ` ID: ${target_id}` : ''}`
                    : '—'}
                </p>
                <p className={styles.shortValue}>{formatDateISO(createdAt)}</p>
                <p className={styles.shortValue}>{formatTimeISO(createdAt)}</p>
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
    </div>
  );
};

export default Audits;
