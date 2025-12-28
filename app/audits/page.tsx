'use client';

import { useEffect, useState } from 'react';

import { useData, useFetch } from '@/hooks';
import { AuditDocument } from '@/types/audit';
import { API_URLS } from '@/constants/api';

import styles from './Audits.module.scss';
import { formatDateISO } from '@/lib/utils';

const Audits = () => {
  const { audits, updateStateAudits } = useData();
  const { fetchGetList, isLoading } = useFetch();

  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    if (isInitialized || !!audits) return;

    setIsInitialized(true);

    const getAudits = async () => {
      const auditList = await fetchGetList<AuditDocument>(API_URLS.AUDITS);

      updateStateAudits(auditList);
    };

    getAudits();
  }, [audits, fetchGetList, isInitialized, updateStateAudits]);

  return (
    <div className={styles.audits}>
      <h1>Audit Logs</h1>
      <div className={styles.tableHeader}>
        <p>ADMIN</p>
        <p className={styles.longHeader}>ACTION</p>
        <p className={styles.shortHeader}>DATE</p>
        <p>LOCATION</p>
      </div>
      <div className={styles.list}>
        {isLoading && <p>Loading...</p>}
        {isInitialized && !isLoading && audits && audits.length === 0 && (
          <p>No audit logs found.</p>
        )}
        {audits &&
          audits.map((audit: AuditDocument, index: number) => (
            <div className={styles.item} key={index}>
              <p className={styles.name}>{audit.adminName}</p>
              <div className={styles.longValue}>
                <p>{audit.action.split(':')[0]}</p>
                <p>{audit.action.split(':')[1]}</p>
              </div>
              <p className={styles.shortValue}>
                {formatDateISO(audit.createdAt)}
              </p>
              <p>{audit.location}</p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Audits;
