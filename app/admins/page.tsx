'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO, formatTimeISO } from '@/lib/utils';
import { AdminDocument } from '@/types/admin';

import styles from './Admins.module.scss';

const Admins = () => {
  const { admins, updateStateAdmins } = useData();
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const updateName = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNotice('');
    setName(e.target.value);
  }, []);

  const createAdmin = useCallback(async () => {
    setIsSubmitting(true);

    const newAdmin = await fetchPost<AdminDocument>(`${API_URLS.ADMINS}/`, {
      payload: { name },
    });

    if (newAdmin) {
      const updatedAdmins = admins ? [...admins, newAdmin] : [newAdmin];
      updateStateAdmins(updatedAdmins);
      setNotice(`${newAdmin.name} has been added as an admin!`);
    } else {
      setNotice('Failed to create admin. Please try again later.');
    }

    setName('');
    setIsSubmitting(false);
  }, [fetchPost, name, admins, updateStateAdmins]);

  const deleteAdmin = useCallback(
    async (adminId: string) => {
      if (!admins) return;

      const deletedAdmin = await fetchDelete<AdminDocument>(
        `${API_URLS.ADMINS}/${adminId}`
      );

      if (deletedAdmin) {
        const newAdmins = admins.filter(
          admin => admin.adminId !== deletedAdmin.adminId
        );

        updateStateAdmins(newAdmins);
        setNotice(`Admin ${deletedAdmin.name} has been deleted!`);
      } else {
        setNotice('Failed to delete admin. Please try again later.');
      }
    },
    [admins, fetchDelete, updateStateAdmins]
  );

  const refreshCode = useCallback(
    async (adminId: string) => {
      if (!admins) return;

      const updatedAdmin = await fetchPatch<AdminDocument>(
        `${API_URLS.ADMINS}/${adminId}?type=code`,
        {}
      );

      if (updatedAdmin) {
        const newAdmins = admins.map(admin =>
          admin.adminId === updatedAdmin.adminId ? updatedAdmin : admin
        );

        updateStateAdmins(newAdmins);
        setNotice(`Admin ${updatedAdmin.name} has been assigned a new code!`);
      } else {
        setNotice('Failed to refresh code. Please try again later.');
      }
    },
    [admins, fetchPatch, updateStateAdmins]
  );

  useEffect(() => {
    if (isInitialized) return;

    setIsInitialized(true);

    const getAdmins = async () => {
      const adminList = await fetchGetList<AdminDocument>(API_URLS.ADMINS);

      updateStateAdmins(adminList);
    };

    getAdmins();
  }, [fetchGetList, isInitialized, updateStateAdmins]);

  if (!isInitialized) return <p>Loading...</p>;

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
          disabled={isLoading || isSubmitting || name.length === 0}>
          Create Admin
        </button>
        <p className={styles.notice}>{notice}</p>
      </div>
      <div className={styles.tableHeader}>
        <p>NAME</p>
        <p className={styles.smallHeader}>CODE</p>
        <p className={styles.smallHeader}>LOGIN DATE</p>
        <p className={styles.smallHeader}>LOGIN TIME</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {(isLoading || !admins) && <div>Loading...</div>}
        {isInitialized && !isLoading && admins && admins.length === 0 && (
          <div>No administrators found.</div>
        )}
        {admins &&
          admins.map((admin: AdminDocument, index: number) => (
            <div className={styles.item} key={index}>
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
                  disabled={isLoading || isSubmitting}>
                  Refresh Code
                </button>
                <button
                  onClick={() => deleteAdmin(admin.adminId)}
                  disabled={isLoading || isSubmitting}>
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Admins;
