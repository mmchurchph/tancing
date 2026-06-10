'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import { OfficiantDocument } from '@mmchurchph/models';
import { Officiant } from '@mmchurchph/types';

import { Modal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';

import styles from './Officiants.module.scss';

type OfficiantFormFields = Pick<Officiant, 'first_name' | 'middle_name' | 'last_name'>;
type OfficiantWithTimestamps = OfficiantDocument & { createdAt: Date; updatedAt: Date };

const Officiants = () => {
  const { modal, officiants, updateStateModal, updateStateOfficiants } =
    useData();
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formValues, setFormValues] = useState<OfficiantFormFields>({
    first_name: '',
    middle_name: '',
    last_name: '',
  });

  const [notice, setNotice] = useState<string>('');

  const updateFormValues = useCallback(
    (type: keyof OfficiantFormFields, e: ChangeEvent<HTMLInputElement>) => {
      setFormValues(prev => ({ ...prev, [type]: e.target.value }));
    },
    [],
  );

  const createOfficiant = useCallback(async () => {
    setIsSubmitting(true);

    const newOfficiant = await fetchPost<OfficiantDocument>(
      `${API_URLS.OFFICIANTS}/`,
      { payload: { ...formValues } },
    );

    if (newOfficiant) {
      const updatedOfficiants = officiants
        ? [...officiants, newOfficiant]
        : [newOfficiant];

      updateStateOfficiants(updatedOfficiants);

      setNotice(
        `${newOfficiant.first_name}${
          newOfficiant.middle_name ? ` ${newOfficiant.middle_name}` : ''
        } ${newOfficiant.last_name} has been added as an officiant!`,
      );
    } else {
      setNotice('Failed to create officiant. Please try again later.');
    }

    setFormValues({ first_name: '', middle_name: '', last_name: '' });
    setIsSubmitting(false);
  }, [fetchPost, formValues, officiants, updateStateOfficiants]);

  const deleteOfficiant = useCallback(
    async (officiant_id: string) => {
      if (!officiants) return;

      const deletedOfficiant = await fetchDelete<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
      );

      if (deletedOfficiant) {
        const newOfficiants = officiants.filter(
          officiant => officiant.officiant_id !== deletedOfficiant.officiant_id,
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${deletedOfficiant.first_name}${
            deletedOfficiant.middle_name
              ? ` ${deletedOfficiant.middle_name}`
              : ''
          } ${deletedOfficiant.last_name} has been deleted!`,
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
              {officiant.first_name} {officiant.last_name}
            </p>
          </div>
        ),
        onConfirm: () => deleteOfficiant(officiant.officiant_id),
      });
    },
    [deleteOfficiant, updateStateModal],
  );

  const toggleOfficiant = useCallback(
    async (officiant_id: string, is_active: boolean) => {
      if (!officiants) return;

      const updatedOfficiant = await fetchPatch<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
        { is_active: !is_active },
      );

      if (updatedOfficiant) {
        const newOfficiants = officiants.map(officiant =>
          officiant.officiant_id === updatedOfficiant.officiant_id
            ? updatedOfficiant
            : officiant,
        );

        updateStateOfficiants(newOfficiants);

        setNotice(
          `Officiant ${updatedOfficiant.first_name}${
            updatedOfficiant.middle_name
              ? ` ${updatedOfficiant.middle_name}`
              : ''
          } ${updatedOfficiant.last_name} has been ${
            updatedOfficiant.is_active ? 'activated' : 'deactivated'
          }!`,
        );
      } else {
        setNotice('Failed to update officiant. Please try again later.');
      }
    },
    [fetchPatch, officiants, updateStateOfficiants],
  );

  useEffect(() => {
    if (officiants) return;

    fetchGetList<OfficiantDocument>(API_URLS.OFFICIANTS)
      .then(updateStateOfficiants);
  }, [fetchGetList, officiants, updateStateOfficiants]);

  return (
    <div className={styles.officiants}>
      <h1>Officiants</h1>
      <div className={styles.create}>
        <input
          type="text"
          onChange={e => updateFormValues('first_name', e)}
          placeholder="First Name"
          value={formValues.first_name}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateFormValues('middle_name', e)}
          placeholder="Middle Name (Optional)"
          value={formValues.middle_name}
          disabled={isLoading}
        />
        <input
          type="text"
          onChange={e => updateFormValues('last_name', e)}
          placeholder="Last Name"
          value={formValues.last_name}
          disabled={isLoading}
        />
        <button
          onClick={createOfficiant}
          disabled={
            isLoading ||
            isSubmitting ||
            !formValues.first_name ||
            !formValues.last_name ||
            modal.isOpen
          }>
          Create Officiant
        </button>
        <p className={styles.notice}>{notice}</p>
      </div>
      <div className={styles.tableHeader}>
        <p>NAME</p>
        <p className={styles.smallHeader}>DATE ADDED</p>
        <p className={styles.smallHeader}>LAST EDITED</p>
        <p className={styles.smallHeader}>STATUS</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {(isLoading || !officiants) && <div>Loading...</div>}
        {!isLoading &&
          officiants &&
          officiants.length === 0 && <div>No officiants found.</div>}
        {officiants &&
          (officiants as OfficiantWithTimestamps[]).map((officiant) => (
            <div className={styles.item} key={officiant.officiant_id}>
              <p
                className={
                  styles.name
                }>{`${officiant.first_name}${officiant.middle_name ? ` ${officiant.middle_name}` : ''} ${officiant.last_name}`}</p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.createdAt)}
              </p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.updatedAt)}
              </p>
              <p className={styles.shortValue}>
                {officiant.is_active ? 'ACTIVE' : 'INACTIVE'}
              </p>
              <div className={styles.actions}>
                <button
                  onClick={() =>
                    toggleOfficiant(officiant.officiant_id, officiant.is_active ?? false)
                  }
                  disabled={isLoading || isSubmitting || modal.isOpen}>
                  {officiant.is_active ? 'Disable' : 'Enable'}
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
