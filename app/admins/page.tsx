'use client';

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';

import { AdminDocument } from '@mmchurchph/models';

import { EditIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDateLong, formatTimeISO } from '@/lib/utils';

import styles from './Admins.module.scss';

const Admins = () => {
  const [admins, setAdmins] = useState<AdminDocument[] | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminDocument | null>(
    null,
  );
  const [adminToEdit, setAdminToEdit] = useState<AdminDocument | null>(null);
  const [adminToRefresh, setAdminToRefresh] = useState<AdminDocument | null>(
    null,
  );
  const [editName, setEditName] = useState<string>('');
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sortedAdmins = useMemo(
    () =>
      admins
        ? [...admins].sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
          )
        : null,
    [admins],
  );

  const updateName = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  }, []);

  const createAdmin = useCallback(async () => {
    setIsSubmitting(true);

    const newAdmin = await fetchPost<AdminDocument>(`${API_URLS.ADMINS}/`, {
      payload: { name },
    });

    if (newAdmin) {
      setAdmins(prev => (prev ? [...prev, newAdmin] : [newAdmin]));
    } else {
      setErrorMessage('Failed to create admin. Please try again later.');
    }

    setName('');
    setIsSubmitting(false);
  }, [fetchPost, name]);

  const deleteAdmin = useCallback(
    async (adminId: string) => {
      const deletedAdmin = await fetchDelete<AdminDocument>(
        `${API_URLS.ADMINS}/${adminId}`,
      );

      if (deletedAdmin) {
        setAdmins(
          prev =>
            prev?.filter(admin => admin.admin_id !== deletedAdmin.admin_id) ??
            null,
        );
      } else {
        setErrorMessage('Failed to delete admin. Please try again later.');
      }
    },
    [fetchDelete],
  );

  const openEditAdmin = useCallback((admin: AdminDocument) => {
    setEditName(admin.name);
    setAdminToEdit(admin);
  }, []);

  const editAdmin = useCallback(
    async (adminId: string, name: string) => {
      const updatedAdmin = await fetchPatch<AdminDocument>(
        `${API_URLS.ADMINS}/${adminId}`,
        { name },
      );

      if (updatedAdmin) {
        setAdmins(
          prev =>
            prev?.map(admin =>
              admin.admin_id === updatedAdmin.admin_id ? updatedAdmin : admin,
            ) ?? null,
        );
      } else {
        setErrorMessage('Failed to update admin. Please try again later.');
      }
    },
    [fetchPatch],
  );

  const refreshCode = useCallback(
    async (adminId: string) => {
      const updatedAdmin = await fetchPatch<AdminDocument>(
        `${API_URLS.ADMINS}/${adminId}?type=password`,
        {},
      );

      if (updatedAdmin) {
        setAdmins(
          prev =>
            prev?.map(admin =>
              admin.admin_id === updatedAdmin.admin_id ? updatedAdmin : admin,
            ) ?? null,
        );
      } else {
        setErrorMessage('Failed to refresh code. Please try again later.');
      }
    },
    [fetchPatch],
  );

  useEffect(() => {
    fetchGetList<AdminDocument>(API_URLS.ADMINS).then(setAdmins);
  }, [fetchGetList]);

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
      </div>
      <div className={styles.tableHeader}>
        <p className={styles.smallHeader}>NAME</p>
        <p className={styles.smallHeader}>CODE</p>
        <p>LAST LOGIN</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {(isLoading || !admins) && <div>Loading...</div>}
        {!isLoading && admins && admins.length === 0 && (
          <div>No administrators found.</div>
        )}
        {sortedAdmins &&
          sortedAdmins.map(admin => (
            <div className={styles.item} key={admin.admin_id}>
              <p className={styles.name}>{admin.name}</p>
              <p className={styles.code}>{admin.password}</p>
              <p>
                {admin.last_login
                  ? `${formatDateLong(admin.last_login)} at ${formatTimeISO(admin.last_login)}`
                  : '—'}
              </p>
              <div className={styles.actions}>
                <button
                  className="iconButton"
                  onClick={() => openEditAdmin(admin)}
                  disabled={isLoading || isSubmitting}
                  aria-label="Edit"
                  title="Edit">
                  <EditIcon />
                </button>
                <button
                  onClick={() => setAdminToRefresh(admin)}
                  disabled={isLoading || isSubmitting}>
                  Refresh Code
                </button>
                <button
                  className="iconButton"
                  onClick={() => setAdminToDelete(admin)}
                  disabled={isLoading || isSubmitting}
                  aria-label="Delete"
                  title="Delete">
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}
      </div>
      <ConfirmModal
        isOpen={!!adminToDelete}
        onClose={() => setAdminToDelete(null)}
        onConfirm={() => adminToDelete && deleteAdmin(adminToDelete.admin_id)}>
        <div className={styles.deleteModal}>
          <p>Are you sure you want to delete admin:</p>
          <p>{adminToDelete?.name}</p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!adminToRefresh}
        onClose={() => setAdminToRefresh(null)}
        onConfirm={() =>
          adminToRefresh && refreshCode(adminToRefresh.admin_id)
        }>
        <div className={styles.refreshModal}>
          <p>Are you sure you want to refresh the code for admin:</p>
          <p>{adminToRefresh?.name}</p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!adminToEdit}
        isConfirmDisabled={editName.length === 0}
        onClose={() => setAdminToEdit(null)}
        onConfirm={() =>
          adminToEdit && editAdmin(adminToEdit.admin_id, editName)
        }>
        <div className={styles.editModal}>
          <p>Edit admin name:</p>
          <input
            type="text"
            onChange={e => setEditName(e.target.value)}
            placeholder="Enter Name"
            value={editName}
          />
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

export default Admins;
