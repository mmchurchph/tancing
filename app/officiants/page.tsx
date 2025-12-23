'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';
import { Name, NameType, OfficiantDocument } from '@/types/officiant';

import styles from './Officiants.module.scss';

const defaultName: Name = {
  firstName: '',
  middleName: '',
  lastName: '',
};

const Officiants = () => {
  const { officiants, updateStateOfficiants } = useData();
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [title, setTitle] = useState<string | null>(null);
  const [name, setName] = useState<Name>(defaultName);
  const [notice, setNotice] = useState<string>('');

  const updateTitle = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setNotice('');
    setTitle(e.target.value || null);
  };

  const updateName = (
    type: NameType,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setNotice('');

    switch (type) {
      case 'first':
        setName(prev => ({ ...prev, firstName: e.target.value }));
        break;
      case 'middle':
        setName(prev => ({ ...prev, middleName: e.target.value }));
        break;
      case 'last':
        setName(prev => ({ ...prev, lastName: e.target.value }));
        break;
      default:
        setName(defaultName);
    }
  };

  const createOfficiant = useCallback(async () => {
    setIsSubmitting(true);

    const newOfficiant = await fetchPost<OfficiantDocument>(
      `${API_URLS.OFFICIANTS}/`,
      {
        payload: {
          ...(title && { title }),
          ...name,
        },
      }
    );

    if (newOfficiant) {
      const updatedOfficiants = officiants
        ? [...officiants, newOfficiant]
        : [newOfficiant];

      updateStateOfficiants(updatedOfficiants);

      setNotice(
        `${newOfficiant.firstName}${
          newOfficiant.middleName ? ` ${newOfficiant.middleName}` : ''
        } ${newOfficiant.lastName} has been added as an officiant!`
      );
    } else {
      setNotice('Failed to create officiant. Please try again later.');
    }

    setName(defaultName);
    setIsSubmitting(false);
  }, [fetchPost, name, officiants, title, updateStateOfficiants]);

  const deleteOfficiant = useCallback(
    async (officiantId: string) => {
      const deletedOfficiant = await fetchDelete<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiantId}`
      );

      if (deletedOfficiant) {
        const newOfficiants = officiants.filter(
          officiant => officiant.officiantId !== deletedOfficiant.officiantId
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${deletedOfficiant.firstName}${
            deletedOfficiant.middleName.length
              ? ` ${deletedOfficiant.middleName}`
              : ''
          } ${deletedOfficiant.lastName} has been deleted!`
        );
      } else {
        setNotice('Failed to delete officiant. Please try again later.');
      }
    },
    [fetchDelete, officiants, updateStateOfficiants]
  );

  const toggleOfficiant = useCallback(
    async (officiantId: string, isActive: boolean) => {
      const updatedOfficiant = await fetchPatch<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiantId}`,
        { isActive: !isActive }
      );

      if (updatedOfficiant) {
        const newOfficiants = officiants.map(officiant =>
          officiant.officiantId === updatedOfficiant.officiantId
            ? updatedOfficiant
            : officiant
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${updatedOfficiant.firstName}${
            updatedOfficiant.middleName.length
              ? ` ${updatedOfficiant.middleName}`
              : ''
          } ${updatedOfficiant.lastName} has been ${
            updatedOfficiant.isActive ? 'activated' : 'deactivated'
          }!`
        );
      } else {
        setNotice('Failed to update officiant. Please try again later.');
      }
    },
    [fetchPatch, officiants, updateStateOfficiants]
  );

  useEffect(() => {
    if (isInitialized) return;

    setIsInitialized(true);

    const getOfficiants = async () => {
      const officiantList = await fetchGetList<OfficiantDocument>(
        API_URLS.OFFICIANTS
      );

      updateStateOfficiants(officiantList);
    };

    getOfficiants();
  }, [fetchGetList, isInitialized, updateStateOfficiants]);

  return (
    <div className={styles.officiants}>
      <h1>Officiants</h1>
      <div className={styles.create}>
        <select onChange={updateTitle}>
          <option value={undefined}>No Title</option>
          <option value="Reverend">Reverend</option>
        </select>
        <input
          type="text"
          onChange={e => updateName('first', e)}
          placeholder="First Name"
          value={name.firstName}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateName('middle', e)}
          placeholder="Middle Name (Optional)"
          value={name.middleName}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateName('last', e)}
          placeholder="Last Name"
          value={name.lastName}
          disabled={isLoading}
        />
        <button
          onClick={createOfficiant}
          disabled={
            isLoading ||
            isSubmitting ||
            name.firstName.length === 0 ||
            name.lastName.length === 0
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
        {!officiants.length && <div>Loading...</div>}
        {officiants.length > 0 &&
          officiants.map((officiant: OfficiantDocument, index: number) => (
            <div className={styles.item} key={index}>
              <p className={styles.shortValue}>{officiant.title}</p>
              <p
                className={
                  styles.name
                }>{`${officiant.firstName} ${officiant.middleName} ${officiant.lastName}`}</p>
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
                  disabled={isLoading || isSubmitting}>
                  {officiant.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => deleteOfficiant(officiant.officiantId)}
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

export default Officiants;
