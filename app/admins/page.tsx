'use client';

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';

import { Admin, formatManilaDate, formatManilaTime } from '@mmchurchph/core';

import { EditIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal, ErrorModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { AdminWithCode } from '@/types/admin';

import styles from './Admins.module.scss';

/**
 * Lists admins, and creates, renames and deletes them and resets their codes.
 */
const Admins = () => {
  const [admins, setAdmins] = useState<Admin[] | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<Admin | null>(null);
  const [adminToEdit, setAdminToEdit] = useState<Admin | null>(null);
  const [adminToReset, setAdminToReset] = useState<Admin | null>(null);
  const [issuedCode, setIssuedCode] = useState<AdminWithCode | null>(null);
  const [editName, setEditName] = useState<string>('');
  const { fetchDelete, fetchGet, fetchPatch, fetchPost, isLoading } =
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

    const result = await fetchPost<AdminWithCode, Pick<Admin, 'name'>>(
      `${API_URLS.ADMINS}/`,
      { name },
    );

    if (result.ok) {
      const { data: created } = result;

      setAdmins(prev => (prev ? [...prev, created.admin] : [created.admin]));
      setIssuedCode(created);
    } else {
      setErrorMessage(`Failed to create admin. ${result.error}`);
    }

    setName('');
    setIsSubmitting(false);
  }, [fetchPost, name]);

  const deleteAdmin = useCallback(
    async (adminId: string) => {
      const result = await fetchDelete<Admin>(`${API_URLS.ADMINS}/${adminId}`);

      if (!result.ok) {
        setErrorMessage(`Failed to delete admin. ${result.error}`);
        return;
      }

      const { data: deletedAdmin } = result;

      setAdmins(
        prev =>
          prev?.filter(admin => admin.admin_id !== deletedAdmin.admin_id) ??
          null,
      );
    },
    [fetchDelete],
  );

  const openEditAdmin = useCallback((admin: Admin) => {
    setEditName(admin.name);
    setAdminToEdit(admin);
  }, []);

  const editAdmin = useCallback(
    async (adminId: string, name: string) => {
      const result = await fetchPatch<Admin>(`${API_URLS.ADMINS}/${adminId}`, {
        name,
      });

      if (!result.ok) {
        setErrorMessage(`Failed to update admin. ${result.error}`);
        return;
      }

      const { data: updatedAdmin } = result;

      setAdmins(
        prev =>
          prev?.map(admin =>
            admin.admin_id === updatedAdmin.admin_id ? updatedAdmin : admin,
          ) ?? null,
      );
    },
    [fetchPatch],
  );

  const resetCode = useCallback(
    async (adminId: string) => {
      const result = await fetchPatch<AdminWithCode, object>(
        `${API_URLS.ADMINS}/${adminId}?type=code`,
        {},
      );

      if (!result.ok) {
        setErrorMessage(`Failed to reset code. ${result.error}`);
        return;
      }

      const { data: reset } = result;

      setAdmins(
        prev =>
          prev?.map(admin =>
            admin.admin_id === reset.admin.admin_id ? reset.admin : admin,
          ) ?? null,
      );
      setIssuedCode(reset);
    },
    [fetchPatch],
  );

  useEffect(() => {
    fetchGet<Admin[]>(API_URLS.ADMINS).then(result => {
      if (!result.ok) {
        setErrorMessage(`Failed to load admins. ${result.error}`);
      }

      setAdmins(result.ok ? result.data : []);
    });
  }, [fetchGet]);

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
        <p className={styles.nameHeader}>NAME</p>
        <p className={styles.wideHeader}>LAST LOGIN (PH)</p>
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
              <p className={styles.lastLogin}>
                {admin.last_login
                  ? `${formatManilaDate(admin.last_login)} at ${formatManilaTime(admin.last_login)}`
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
                  onClick={() => setAdminToReset(admin)}
                  disabled={isLoading || isSubmitting}>
                  Reset Code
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
        isOpen={!!adminToReset}
        onClose={() => setAdminToReset(null)}
        onConfirm={() => adminToReset && resetCode(adminToReset.admin_id)}>
        <div className={styles.resetModal}>
          <p>
            Their current Constantina session will end. Are you sure you want to
            reset the code for admin:
          </p>
          <p>{adminToReset?.name}</p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!issuedCode}
        isError
        onClose={() => setIssuedCode(null)}>
        <div className={styles.codeModal}>
          <p>New code for {issuedCode?.admin.name}:</p>
          <p className={styles.code}>{issuedCode?.code}</p>
          <p className={styles.note}>
            Copy it now. It can&apos;t be shown again.
          </p>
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
      <ErrorModal
        message={errorMessage}
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
};

export default Admins;
