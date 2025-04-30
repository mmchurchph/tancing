'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { useApi } from '@/hooks';
import { AdminDocument } from '@/interfaces/admin';
import { formatDateISO, formatTimeISO } from '@/lib/utils';

import styles from './Admins.module.scss';

const Admins = () => {
  const { isLoading, payload, fetchDelete, fetchGet, fetchPatch, fetchPost } =
    useApi('/api/admins');

  const [admins, setAdmins] = useState(new Map<string, AdminDocument>());
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const updateName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotice('');
    setName(e.target.value);
  };

  const createAdmin = useCallback(async () => {
    const response = await fetchPost({ name });

    if (response.name) {
      setAdmins(prev => {
        const updated = new Map(prev);
        updated.set(response.adminId, response);
        return updated;
      });
      setNotice(`${response.name} has been added as an admin!`);
    } else if (response.error) {
      setNotice(response.error);
    }

    setName('');
  }, [fetchPost, name]);

  const deleteAdmin = useCallback(
    async (id: string) => {
      const response = await fetchDelete(id);

      if (response.name) {
        setAdmins(prev => {
          const updated = new Map(prev);
          updated.delete(id);
          return updated;
        });
        setNotice(`Admin ${response.name} has been deleted!`);
      } else if (response.error) {
        setNotice(response.error);
      }
    },
    [fetchDelete]
  );

  const refreshCode = useCallback(
    async (id: string) => {
      const response = await fetchPatch(id, 'code');

      if (response.name) {
        setAdmins(prev => {
          const updated = new Map(prev);
          updated.set(id, response);
          return updated;
        });
        setNotice(`Admin ${response.name} has been assigned a new code!`);
      } else if (response.error) {
        setNotice(response.error);
      }
    },
    [fetchPatch]
  );

  useEffect(() => {
    if (isInitialized) return;

    const getAdmins = async () => {
      const response = await fetchGet();

      if (response.error) return;

      const updated = new Map<string, AdminDocument>();

      response.forEach((admin: AdminDocument) => {
        updated.set(admin.adminId, admin);
      });

      setAdmins(updated);
    };

    setIsInitialized(true);
    getAdmins();
  }, [fetchGet, isInitialized]);

  return (
    <div className={styles.admins}>
      <h1>Administrators</h1>
      <div className={styles.create}>
        <input
          type="text"
          onChange={updateName}
          placeholder="Enter Name"
          value={name}
          disabled={isLoading}
        />
        <button
          onClick={createAdmin}
          disabled={
            (isLoading && payload === JSON.stringify({ name })) ||
            name.length === 0
          }>
          Create Admin
        </button>
        <p className={styles.notice}>{notice}</p>
      </div>
      <div className={styles.adminHeader}>
        <p>NAME</p>
        <p className={styles.smallHeader}>CODE</p>
        <p className={styles.smallHeader}>LOGIN DATE</p>
        <p className={styles.smallHeader}>LOGIN TIME</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.adminList}>
        {Array.from(admins.values()).map(
          (admin: AdminDocument, index: number) => (
            <div className={styles.adminItem} key={index}>
              <p className={styles.name}>{admin.name}</p>
              <p className={styles.code}>{admin.code}</p>
              <p className={styles.lastLogin}>
                {formatDateISO(admin.lastLoginAt)}
              </p>
              <p className={styles.lastLogin}>
                {formatTimeISO(admin.lastLoginAt)}
              </p>
              <div className={styles.actions}>
                <button
                  onClick={() => refreshCode(admin.adminId)}
                  disabled={isLoading && payload === admin.adminId}>
                  Refresh Code
                </button>
                <button
                  onClick={() => deleteAdmin(admin.adminId)}
                  disabled={isLoading && payload === admin.adminId}>
                  Delete
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Admins;
