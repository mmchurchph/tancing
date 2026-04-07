'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { Modal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';
import { OfficiantDocument } from '@/types/officiant';

import styles from './Officiants.module.scss';

const Officiants = () => {
  const { modal, officiants, updateStateModal, updateStateOfficiants } =
    useData();
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formValues, setFormValues] = useState<Partial<OfficiantDocument>>({
    firstName: '',
    middleName: '',
    lastName: '',
  });

  const [title, setTitle] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>('');

  const updateFormValues = useCallback(
    (type: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const updatedValue = e.target.value;

      setFormValues(prev => ({
        ...prev,
        [type]: updatedValue !== '' ? updatedValue : undefined,
      }));
    },
    [],
  );

  const updateTitle = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setNotice('');
    setTitle(e.target.value || null);
  };

  const createOfficiant = useCallback(async () => {
    setIsSubmitting(true);

    const newOfficiant = await fetchPost<OfficiantDocument>(
      `${API_URLS.OFFICIANTS}/`,
      {
        payload: {
          ...(title && { title }),
          ...formValues,
        },
      },
    );

    if (newOfficiant) {
      const updatedOfficiants = officiants
        ? [...officiants, newOfficiant]
        : [newOfficiant];

      updateStateOfficiants(updatedOfficiants);

      setNotice(
        `${newOfficiant.firstName}${
          newOfficiant.middleName ? ` ${newOfficiant.middleName}` : ''
        } ${newOfficiant.lastName} has been added as an officiant!`,
      );
    } else {
      setNotice('Failed to create officiant. Please try again later.');
    }

    setFormValues({ firstName: '', middleName: '', lastName: '' });
    setIsSubmitting(false);
  }, [fetchPost, formValues, officiants, title, updateStateOfficiants]);

  const deleteOfficiant = useCallback(
    async (officiantId: string) => {
      if (!officiants) return;

      const deletedOfficiant = await fetchDelete<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiantId}`,
      );

      if (deletedOfficiant) {
        const newOfficiants = officiants.filter(
          officiant => officiant.officiantId !== deletedOfficiant.officiantId,
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${deletedOfficiant.firstName}${
            deletedOfficiant.middleName?.length
              ? ` ${deletedOfficiant.middleName}`
              : ''
          } ${deletedOfficiant.lastName} has been deleted!`,
        );
      } else {
        setNotice('Failed to delete officiant. Please try again later.');
      }
    },
    [fetchDelete, officiants, updateStateOfficiants],
  );

  const confirmDeleteOfficiant = useCallback(
    (officiant: OfficiantDocument) => {
      updateStateModal({
        isOpen: true,
        isError: false,
        content: (
          <div className={styles.deleteModal}>
            <p>Are you sure you want to delete officiant:</p>
            <p>
              {officiant.firstName} {officiant.lastName}
            </p>
          </div>
        ),
        onConfirm: () => deleteOfficiant(officiant.officiantId),
      });
    },
    [deleteOfficiant, updateStateModal],
  );

  const toggleOfficiant = useCallback(
    async (officiantId: string, isActive: boolean) => {
      if (!officiants) return;

      const updatedOfficiant = await fetchPatch<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiantId}`,
        { isActive: !isActive },
      );

      if (updatedOfficiant) {
        const newOfficiants = officiants.map(officiant =>
          officiant.officiantId === updatedOfficiant.officiantId
            ? updatedOfficiant
            : officiant,
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${updatedOfficiant.firstName}${
            updatedOfficiant.middleName?.length
              ? ` ${updatedOfficiant.middleName}`
              : ''
          } ${updatedOfficiant.lastName} has been ${
            updatedOfficiant.isActive ? 'activated' : 'deactivated'
          }!`,
        );
      } else {
        setNotice('Failed to update officiant. Please try again later.');
      }
    },
    [fetchPatch, officiants, updateStateOfficiants],
  );

  useEffect(() => {
    if (isInitialized || !!officiants) return;

    setIsInitialized(true);

    const getOfficiants = async () => {
      const officiantList = await fetchGetList<OfficiantDocument>(
        API_URLS.OFFICIANTS,
      );

      updateStateOfficiants(officiantList);
    };

    getOfficiants();
  }, [fetchGetList, isInitialized, officiants, updateStateOfficiants]);

  return (
    <div className={styles.officiants}>
      <h1>Officiants</h1>
      <div className={styles.create}>
        <select onChange={updateTitle}>
          <option value="">No Title</option>
          <option value="Reverend">Reverend</option>
        </select>
        <input
          type="text"
          onChange={e => updateFormValues('firstName', e)}
          placeholder="First Name"
          value={formValues.firstName}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateFormValues('middleName', e)}
          placeholder="Middle Name (Optional)"
          value={formValues.middleName}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateFormValues('lastName', e)}
          placeholder="Last Name"
          value={formValues.lastName}
          disabled={isLoading}
        />
        <button
          onClick={createOfficiant}
          disabled={
            isLoading ||
            isSubmitting ||
            formValues?.firstName?.length === 0 ||
            formValues?.lastName?.length === 0 ||
            modal.isOpen
          }>
          Create Officiant
        </button>
        <p className={styles.notice}>{notice}</p>
      </div>
      <div className={styles.tableHeader}>
        <p className={styles.smallHeader}>TITLE</p>
        <p>NAME</p>
        <p className={styles.smallHeader}>DATE ADDED</p>
        <p className={styles.smallHeader}>LAST EDITED</p>
        <p className={styles.smallHeader}>STATUS</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {(isLoading || !officiants) && <div>Loading...</div>}
        {isInitialized &&
          !isLoading &&
          officiants &&
          officiants.length === 0 && <div>No officiants found.</div>}
        {officiants &&
          officiants.map((officiant: OfficiantDocument) => (
            <div className={styles.item} key={officiant.officiantId}>
              <p className={styles.shortValue}>{officiant.title}</p>
              <p
                className={
                  styles.name
                }>{`${officiant.firstName}${officiant.middleName ? ` ${officiant.middleName}` : ''} ${officiant.lastName}`}</p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.createdAt)}
              </p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.updatedAt)}
              </p>
              <p className={styles.shortValue}>
                {officiant.isActive ? 'ACTIVE' : 'INACTIVE'}
              </p>
              <div className={styles.actions}>
                <button
                  onClick={() =>
                    toggleOfficiant(officiant.officiantId, officiant.isActive)
                  }
                  disabled={isLoading || isSubmitting || modal.isOpen}>
                  {officiant.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => confirmDeleteOfficiant(officiant)}
                  disabled={isLoading || isSubmitting || modal.isOpen}>
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
      {modal.isOpen && <Modal />}
    </div>
  );
};

export default Officiants;
