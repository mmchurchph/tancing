'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import { OfficiantDocument } from '@mmchurchph/models';
import { Officiant } from '@mmchurchph/types';

import { CrossIcon, EditIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';
import { ConfigDocument } from '@/types/config';

import styles from './Officiants.module.scss';

type OfficiantFormFields = Pick<
  Officiant,
  'first_name' | 'middle_name' | 'last_name'
>;
type OfficiantWithTimestamps = OfficiantDocument & {
  createdAt: Date;
  updatedAt: Date;
};

const Officiants = () => {
  const { officiants, updateStateOfficiants } = useData();
  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [churchMinisterId, setChurchMinisterId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formValues, setFormValues] = useState<OfficiantFormFields>({
    first_name: '',
    middle_name: '',
    last_name: '',
  });

  const [notice, setNotice] = useState<string>('');
  const [officiantToDelete, setOfficiantToDelete] =
    useState<OfficiantDocument | null>(null);
  const [officiantToEdit, setOfficiantToEdit] =
    useState<OfficiantDocument | null>(null);
  const [editValues, setEditValues] = useState<OfficiantFormFields>({
    first_name: '',
    middle_name: '',
    last_name: '',
  });
  const [editIsMinister, setEditIsMinister] = useState(false);
  const [officiantToToggle, setOfficiantToToggle] =
    useState<OfficiantDocument | null>(null);

  const isTogglingMinister =
    !!officiantToToggle?.is_active &&
    officiantToToggle.officiant_id === churchMinisterId;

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

  const updateEditValues = useCallback(
    (type: keyof OfficiantFormFields, e: ChangeEvent<HTMLInputElement>) => {
      setEditValues(prev => ({ ...prev, [type]: e.target.value }));
    },
    [],
  );

  const openEditOfficiant = useCallback(
    (officiant: OfficiantDocument) => {
      setEditValues({
        first_name: officiant.first_name,
        middle_name: officiant.middle_name ?? '',
        last_name: officiant.last_name,
      });
      setEditIsMinister(officiant.officiant_id === churchMinisterId);
      setOfficiantToEdit(officiant);
    },
    [churchMinisterId],
  );

  const updateChurchMinister = useCallback(
    async (officiant_id: string) => {
      const updatedConfig = churchMinisterId
        ? await fetchPatch<ConfigDocument>(
            `${API_URLS.CONFIGS}/church_minister`,
            { value: officiant_id },
          )
        : await fetchPost<ConfigDocument>(`${API_URLS.CONFIGS}/`, {
            payload: { key: 'church_minister', value: officiant_id },
          });

      if (!updatedConfig) {
        setNotice('Failed to set church minister. Please try again later.');
        return;
      }

      setChurchMinisterId(updatedConfig.value);
    },
    [churchMinisterId, fetchPatch, fetchPost],
  );

  const editOfficiant = useCallback(
    async (officiant_id: string, values: OfficiantFormFields) => {
      if (!officiants) return;

      const updatedOfficiant = await fetchPatch<OfficiantDocument>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
        { ...values },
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
          } ${updatedOfficiant.last_name} has been updated!`,
        );
      } else {
        setNotice('Failed to update officiant. Please try again later.');
      }
    },
    [fetchPatch, officiants, updateStateOfficiants],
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

    fetchGetList<OfficiantDocument>(API_URLS.OFFICIANTS).then(
      updateStateOfficiants,
    );
  }, [fetchGetList, officiants, updateStateOfficiants]);

  useEffect(() => {
    fetchGetList<ConfigDocument>(API_URLS.CONFIGS).then(configs => {
      const churchMinister = configs?.find(
        config => config.key === 'church_minister',
      );

      setChurchMinisterId(churchMinister?.value ?? null);
    });
  }, [fetchGetList]);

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
            !formValues.last_name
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
        {!isLoading && officiants && officiants.length === 0 && (
          <div>No officiants found.</div>
        )}
        {officiants &&
          (officiants as OfficiantWithTimestamps[]).map(officiant => (
            <div className={styles.item} key={officiant.officiant_id}>
              <p className={styles.name}>
                {`${officiant.first_name}${officiant.middle_name ? ` ${officiant.middle_name}` : ''} ${officiant.last_name}`}
                {officiant.officiant_id === churchMinisterId && (
                  <span
                    className={styles.ministerIcon}
                    aria-label="Church Minister"
                    title="Church Minister">
                    <CrossIcon />
                  </span>
                )}
              </p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.createdAt)}
              </p>
              <p className={styles.shortValue}>
                {formatDateISO(officiant.updatedAt)}
              </p>
              <p className={styles.shortValue}>
                <span
                  className={`${styles.status} ${
                    officiant.is_active ? styles.active : styles.inactive
                  }`}>
                  {officiant.is_active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </p>
              <div className={styles.actions}>
                <button
                  className="iconButton"
                  onClick={() => openEditOfficiant(officiant)}
                  disabled={isLoading || isSubmitting}
                  aria-label="Edit"
                  title="Edit">
                  <EditIcon />
                </button>
                <button
                  onClick={() => setOfficiantToToggle(officiant)}
                  disabled={isLoading || isSubmitting}>
                  {officiant.is_active ? 'Disable' : 'Enable'}
                </button>
                <button
                  className="iconButton"
                  onClick={() => setOfficiantToDelete(officiant)}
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
        isOpen={!!officiantToDelete}
        onClose={() => setOfficiantToDelete(null)}
        onConfirm={() =>
          officiantToDelete && deleteOfficiant(officiantToDelete.officiant_id)
        }>
        <div className={styles.deleteModal}>
          <p>Are you sure you want to delete officiant:</p>
          <p>
            {officiantToDelete?.first_name} {officiantToDelete?.last_name}
          </p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!officiantToToggle}
        isError={isTogglingMinister}
        onClose={() => setOfficiantToToggle(null)}
        onConfirm={() =>
          officiantToToggle &&
          toggleOfficiant(
            officiantToToggle.officiant_id,
            officiantToToggle.is_active ?? false,
          )
        }>
        {isTogglingMinister ? (
          <div className={styles.errorModal}>
            <p>
              {officiantToToggle?.first_name} {officiantToToggle?.last_name} is
              the current Church Minister.
            </p>
            <p>Set a different Church Minister before disabling them.</p>
          </div>
        ) : (
          <div className={styles.toggleModal}>
            <p>
              Are you sure you want to{' '}
              {officiantToToggle?.is_active ? 'disable' : 'enable'} officiant:
            </p>
            <p>
              {officiantToToggle?.first_name} {officiantToToggle?.last_name}
            </p>
          </div>
        )}
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!officiantToEdit}
        isConfirmDisabled={!editValues.first_name || !editValues.last_name}
        onClose={() => setOfficiantToEdit(null)}
        onConfirm={async () => {
          if (!officiantToEdit) return;

          await editOfficiant(officiantToEdit.officiant_id, editValues);

          if (
            editIsMinister &&
            officiantToEdit.officiant_id !== churchMinisterId
          ) {
            await updateChurchMinister(officiantToEdit.officiant_id);
          }
        }}>
        <div className={styles.editModal}>
          <p>Edit officiant name:</p>
          <input
            type="text"
            onChange={e => updateEditValues('first_name', e)}
            placeholder="First Name"
            value={editValues.first_name}
          />
          <input
            type="text"
            onChange={e => updateEditValues('middle_name', e)}
            placeholder="Middle Name (Optional)"
            value={editValues.middle_name}
          />
          <input
            type="text"
            onChange={e => updateEditValues('last_name', e)}
            placeholder="Last Name"
            value={editValues.last_name}
          />
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={editIsMinister}
              onChange={e => setEditIsMinister(e.target.checked)}
              disabled={
                !officiantToEdit?.is_active ||
                officiantToEdit.officiant_id === churchMinisterId
              }
            />
            Set as Church Minister
          </label>
          {officiantToEdit && !officiantToEdit.is_active && (
            <p className={styles.hint}>
              Officiant must be active to be set as Church Minister.
            </p>
          )}
        </div>
      </ConfirmModal>
    </div>
  );
};

export default Officiants;
