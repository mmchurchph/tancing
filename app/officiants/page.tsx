'use client';

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';

import {
  formatManilaDateISO,
  formatPersonName,
  NameSuffix,
  Officiant,
} from '@mmchurchph/core';

import { CrossIcon, EditIcon, TrashIcon } from '@/components/Icons';
import { ConfirmModal, ErrorModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';

import styles from './Officiants.module.scss';

type FormChangeEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement>;

// Form values are strings; an empty middle name or suffix is left out
type OfficiantFormFields = Record<
  'first_name' | 'middle_name' | 'last_name' | 'suffix',
  string
>;

const EMPTY_FORM: OfficiantFormFields = {
  first_name: '',
  middle_name: '',
  last_name: '',
  suffix: '',
};

const SUFFIX_OPTIONS = [
  <option key="" value="">
    No Suffix
  </option>,
  ...Object.values(NameSuffix).map(suffix => (
    <option key={suffix} value={suffix}>
      {suffix}
    </option>
  )),
];

// A state update that swaps the updated officiant into the list
const replaceOfficiant =
  (updated: Officiant) => (officiants: Officiant[] | null) =>
    officiants?.map(officiant =>
      officiant.officiant_id === updated.officiant_id ? updated : officiant,
    ) ?? null;

/** Lists officiants, and manages them and the church minister. */
const Officiants = () => {
  const [officiants, setOfficiants] = useState<Officiant[] | null>(null);
  const { fetchDelete, fetchGet, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formValues, setFormValues] = useState<OfficiantFormFields>(EMPTY_FORM);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [officiantToDelete, setOfficiantToDelete] = useState<Officiant | null>(
    null,
  );
  const [officiantToEdit, setOfficiantToEdit] = useState<Officiant | null>(
    null,
  );
  const [editValues, setEditValues] = useState<OfficiantFormFields>(EMPTY_FORM);
  const [editIsMinister, setEditIsMinister] = useState(false);
  const [officiantToToggle, setOfficiantToToggle] = useState<Officiant | null>(
    null,
  );

  const sortedOfficiants = useMemo(
    () =>
      officiants
        ? [...officiants].sort(
            (a, b) =>
              Number(!!b.is_active) - Number(!!a.is_active) ||
              formatPersonName(a).localeCompare(
                formatPersonName(b),
                undefined,
                { sensitivity: 'base' },
              ),
          )
        : null,
    [officiants],
  );

  const churchMinisterId =
    officiants?.find(officiant => officiant.is_church_minister)?.officiant_id ??
    null;

  const isDeletingMinister =
    !!officiantToDelete && officiantToDelete.officiant_id === churchMinisterId;

  const isTogglingMinister =
    !!officiantToToggle?.is_active &&
    officiantToToggle.officiant_id === churchMinisterId;

  const updateFormValues = useCallback(
    (type: keyof OfficiantFormFields, e: FormChangeEvent) => {
      setFormValues(prev => ({ ...prev, [type]: e.target.value }));
    },
    [],
  );

  const createOfficiant = useCallback(async () => {
    setIsSubmitting(true);

    const result = await fetchPost<Officiant, OfficiantFormFields>(
      `${API_URLS.OFFICIANTS}/`,
      formValues,
    );

    if (result.ok) {
      setOfficiants(prev => [...(prev ?? []), result.data]);
    } else {
      setErrorMessage(`Failed to create officiant. ${result.error}`);
    }

    setFormValues(EMPTY_FORM);
    setIsSubmitting(false);
  }, [fetchPost, formValues]);

  const deleteOfficiant = useCallback(
    async (officiant_id: string) => {
      const result = await fetchDelete<Officiant>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
      );

      if (!result.ok) {
        setErrorMessage(`Failed to delete officiant. ${result.error}`);
        return;
      }

      setOfficiants(
        prev =>
          prev?.filter(
            officiant => officiant.officiant_id !== result.data.officiant_id,
          ) ?? null,
      );
    },
    [fetchDelete],
  );

  const updateEditValues = useCallback(
    (type: keyof OfficiantFormFields, e: FormChangeEvent) => {
      setEditValues(prev => ({ ...prev, [type]: e.target.value }));
    },
    [],
  );

  const openEditOfficiant = useCallback(
    (officiant: Officiant) => {
      setEditValues({
        first_name: officiant.first_name,
        middle_name: officiant.middle_name ?? '',
        last_name: officiant.last_name,
        suffix: officiant.suffix ?? '',
      });
      setEditIsMinister(officiant.officiant_id === churchMinisterId);
      setOfficiantToEdit(officiant);
    },
    [churchMinisterId],
  );

  const updateChurchMinister = useCallback(
    async (officiant_id: string) => {
      const result = await fetchPatch<Officiant>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
        { is_church_minister: true },
      );

      if (!result.ok) {
        setErrorMessage(`Failed to set church minister. ${result.error}`);
        return;
      }

      // The previous minister loses the flag too, so reload the whole list
      const refreshed = await fetchGet<Officiant[]>(API_URLS.OFFICIANTS);

      if (refreshed.ok) setOfficiants(refreshed.data);
    },
    [fetchGet, fetchPatch],
  );

  const editOfficiant = useCallback(
    async (officiant_id: string, values: OfficiantFormFields) => {
      const result = await fetchPatch<Officiant, OfficiantFormFields>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
        values,
      );

      if (!result.ok) {
        setErrorMessage(`Failed to update officiant. ${result.error}`);
        return;
      }

      setOfficiants(replaceOfficiant(result.data));
    },
    [fetchPatch],
  );

  const toggleOfficiant = useCallback(
    async (officiant_id: string, is_active: boolean) => {
      const result = await fetchPatch<Officiant>(
        `${API_URLS.OFFICIANTS}/${officiant_id}`,
        { is_active: !is_active },
      );

      if (!result.ok) {
        const verb = is_active ? 'deactivate' : 'activate';

        setErrorMessage(`Failed to ${verb} officiant. ${result.error}`);
        return;
      }

      setOfficiants(replaceOfficiant(result.data));
    },
    [fetchPatch],
  );

  useEffect(() => {
    fetchGet<Officiant[]>(API_URLS.OFFICIANTS).then(result => {
      if (!result.ok) {
        setErrorMessage(`Failed to load officiants. ${result.error}`);
      }

      setOfficiants(result.ok ? result.data : []);
    });
  }, [fetchGet]);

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
        <select
          onChange={e => updateFormValues('suffix', e)}
          value={formValues.suffix}
          disabled={isLoading}
          aria-label="Suffix">
          {SUFFIX_OPTIONS}
        </select>
        <button
          onClick={createOfficiant}
          disabled={
            isLoading ||
            isSubmitting ||
            !formValues.first_name ||
            !formValues.last_name
          }>
          Add Officiant
        </button>
      </div>
      <p className={styles.legend}>
        The
        <span className={styles.ministerIcon}>
          <CrossIcon />
        </span>
        icon marks the current Church Minister. Only one officiant can be Church
        Minister at a time.
      </p>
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
        {sortedOfficiants &&
          sortedOfficiants.map(officiant => (
            <div className={styles.item} key={officiant.officiant_id}>
              <p className={styles.name}>
                {formatPersonName(officiant)}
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
                {formatManilaDateISO(officiant.createdAt) ?? '—'}
              </p>
              <p className={styles.shortValue}>
                {formatManilaDateISO(officiant.updatedAt) ?? '—'}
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
                  className={styles.toggleButton}
                  onClick={() => setOfficiantToToggle(officiant)}
                  disabled={isLoading || isSubmitting}>
                  {officiant.is_active ? 'Deactivate' : 'Activate'}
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
        isError={isDeletingMinister}
        onClose={() => setOfficiantToDelete(null)}
        onConfirm={() =>
          officiantToDelete && deleteOfficiant(officiantToDelete.officiant_id)
        }>
        {isDeletingMinister ? (
          <div className={styles.errorModal}>
            <p>
              {formatPersonName(officiantToDelete)} is the current Church
              Minister.
            </p>
            <p>Set a different Church Minister before deleting them.</p>
          </div>
        ) : (
          <div className={styles.deleteModal}>
            <p>Are you sure you want to delete officiant:</p>
            <p>{formatPersonName(officiantToDelete)}</p>
          </div>
        )}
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
              {formatPersonName(officiantToToggle)} is the current Church
              Minister.
            </p>
            <p>Set a different Church Minister before deactivating them.</p>
          </div>
        ) : (
          <div className={styles.toggleModal}>
            <p>
              Are you sure you want to{' '}
              {officiantToToggle?.is_active ? 'deactivate' : 'activate'}{' '}
              officiant:
            </p>
            <p>{formatPersonName(officiantToToggle)}</p>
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
          <select
            onChange={e => updateEditValues('suffix', e)}
            value={editValues.suffix}
            aria-label="Suffix">
            {SUFFIX_OPTIONS}
          </select>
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
      <ErrorModal
        message={errorMessage}
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
};

export default Officiants;
