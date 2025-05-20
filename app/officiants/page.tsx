'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { useApi } from '@/hooks';
import { OfficiantDocument } from '@/interfaces/officiant';
import { Name, NameType } from '@/interfaces/shared';
import { formatDateISO } from '@/lib/utils';

import styles from './Officiants.module.scss';

const defaultName: Name = {
  firstName: '',
  middleName: '',
  lastName: '',
};

const Officiants = () => {
  const { isLoading, payload, fetchDelete, fetchGet, fetchPost } =
    useApi('/api/officiants');

  const [officiants, setOfficiants] = useState(
    new Map<string, OfficiantDocument>()
  );

  const [isInitialized, setIsInitialized] = useState<boolean>(false);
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
    const response = await fetchPost({
      ...(title && { title }),
      ...name,
    });

    if (response.firstName && response.lastName) {
      setOfficiants(prev => {
        const updated = new Map(prev);
        updated.set(response.officiantId, response);
        return updated;
      });

      setNotice(
        `${response.firstName} ${response.lastName} has been added as an officiant!`
      );
    } else if (response.error) {
      setNotice(response.error);
    }

    setName(defaultName);
  }, [fetchPost, name, title]);

  const deleteOfficiant = useCallback(
    async (id: string) => {
      const response = await fetchDelete(id);

      if (response.firstName && response.lastName) {
        setOfficiants(prev => {
          const updated = new Map(prev);
          updated.delete(id);
          return updated;
        });
        setNotice(
          `${response.title ?? 'Officiant'} ${response.firstName} ${
            response.lastName
          } has been deleted!`
        );
      } else if (response.error) {
        setNotice(response.error);
      }
    },
    [fetchDelete]
  );

  useEffect(() => {
    if (isInitialized) return;

    const getOfficiants = async () => {
      const response = await fetchGet();

      if (response.error) return;

      const updated = new Map<string, OfficiantDocument>();

      response.forEach((officiant: OfficiantDocument) => {
        updated.set(officiant.officiantId, officiant);
      });

      setOfficiants(updated);
    };

    setIsInitialized(true);
    getOfficiants();
  }, [fetchGet, isInitialized]);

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
            (isLoading && payload === JSON.stringify({ ...name, title })) ||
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
        {Array.from(officiants.values()).map(
          (officiant: OfficiantDocument, index: number) => (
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
                  onClick={() => deleteOfficiant(officiant.officiantId)}
                  disabled={isLoading && payload === officiant.officiantId}>
                  {officiant.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => deleteOfficiant(officiant.officiantId)}
                  disabled={isLoading && payload === officiant.officiantId}>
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

export default Officiants;
