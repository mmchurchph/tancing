'use client';

import { useEffect, useState } from 'react';

import { AuditDocument } from '@mmchurchph/models';

import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';

import styles from './Audits.module.scss';

type AuditWithTimestamps = AuditDocument & { createdAt: Date };

const Audits = () => {
  const [audits, setAudits] = useState<AuditDocument[] | null>(null);
  const { fetchGetList, isLoading } = useFetch();

  useEffect(() => {
    fetchGetList<AuditDocument>(API_URLS.AUDITS).then(setAudits);
  }, [fetchGetList]);

  return (
    <div className={styles.audits}>
      <h1>Audit Logs</h1>
      <div className={styles.tableHeader}>
        <p>ADMIN</p>
        <p>ACTION</p>
        <p>TARGET</p>
        <p className={styles.shortHeader}>DATE</p>
        <p>LOCATION</p>
      </div>
      <div className={styles.list}>
        {isLoading && <p>Loading...</p>}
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
                <p className={styles.name}>{admin_name}</p>
                <p>{action}</p>
                <p>{target_type ? `${target_type}${target_id ? `:${target_id}` : ''}` : '—'}</p>
                <p className={styles.shortValue}>{formatDateISO(createdAt)}</p>
                <p>{location}</p>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default Audits;
