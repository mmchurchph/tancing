'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import { OfficiantDocument } from '@mmchurchph/models';

import { TrashIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { OfficiantSelect } from '@/components/OfficiantSelect';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { formatDateISO } from '@/lib/utils';
import { ConfigDocument } from '@/types/config';

import styles from './Settings.module.scss';

const Settings = () => {
  const [configs, setConfigs] = useState<ConfigDocument[] | null>(null);
  const [configToDelete, setConfigToDelete] = useState<ConfigDocument | null>(
    null,
  );
  const { officiants, updateStateOfficiants } = useData();

  const { fetchDelete, fetchGetList, fetchPatch, fetchPost, isLoading } =
    useFetch();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formValues, setFormValues] = useState<Partial<ConfigDocument>>({
    key: '',
    value: '',
  });

  const [editedKey, setEditedKey] = useState<string | null>(null);
  const [editedValue, setEditedValue] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>('');

  const updateFormValues = useCallback(
    (
      type: keyof Pick<ConfigDocument, 'key' | 'value'>,
      e: ChangeEvent<HTMLInputElement>,
    ) => {
      setFormValues(prev => ({ ...prev, [type]: e.target.value }));
    },
    [],
  );

  const createConfig = useCallback(async () => {
    setIsSubmitting(true);

    const newConfig = await fetchPost<ConfigDocument>(`${API_URLS.CONFIGS}/`, {
      payload: { ...formValues },
    });

    if (newConfig) {
      setConfigs(prev => (prev ? [...prev, newConfig] : [newConfig]));
      setNotice(`Configuration has been added: ${newConfig.key}`);
    } else {
      setNotice('Failed to create config. Please try again later.');
    }

    setFormValues({ key: '', value: '' });
    setIsSubmitting(false);
  }, [fetchPost, formValues]);

  const deleteConfig = useCallback(
    async (key: string) => {
      const deletedConfig = await fetchDelete<ConfigDocument>(
        `${API_URLS.CONFIGS}/${key}`,
      );

      if (deletedConfig) {
        setConfigs(
          prev =>
            prev?.filter(config => config.key !== deletedConfig.key) ?? null,
        );
        setNotice(`Configuration has been deleted: ${deletedConfig.key}`);
      } else {
        setNotice('Failed to delete config. Please try again later.');
      }
    },
    [fetchDelete],
  );

  const updateConfig = useCallback(
    async (key: string) => {
      if (!editedKey || !editedValue) return;

      const updatedConfig = await fetchPatch<ConfigDocument>(
        `${API_URLS.CONFIGS}/${key}`,
        { value: editedValue },
      );

      if (updatedConfig) {
        setConfigs(
          prev =>
            prev?.map(config =>
              config.key === updatedConfig.key ? updatedConfig : config,
            ) ?? null,
        );
        setNotice(`Configuration has been updated: ${updatedConfig.key}`);
      } else {
        setNotice('Failed to update config. Please try again later.');
      }

      setEditedKey(null);
      setEditedValue(null);
    },
    [editedKey, editedValue, fetchPatch],
  );

  useEffect(() => {
    fetchGetList<ConfigDocument>(API_URLS.CONFIGS).then(setConfigs);
  }, [fetchGetList]);

  useEffect(() => {
    if (officiants) return;

    fetchGetList<OfficiantDocument>(API_URLS.OFFICIANTS).then(
      updateStateOfficiants,
    );
  }, [officiants, fetchGetList, updateStateOfficiants]);

  return (
    <div className={styles.settings}>
      <h1>Settings</h1>
      <div className={styles.create}>
        <input
          type="text"
          onChange={e => updateFormValues('key', e)}
          placeholder="Enter Key"
          value={formValues.key}
          disabled={isLoading || isSubmitting}
        />
        <input
          type="text"
          onChange={e => updateFormValues('value', e)}
          placeholder="Enter Value"
          value={formValues.value}
          disabled={isLoading || isSubmitting}
        />
        <button
          onClick={createConfig}
          disabled={
            isLoading ||
            isSubmitting ||
            !formValues.key ||
            !formValues.value
          }>
          Create Config
        </button>
        <p className={styles.notice}>{notice}</p>
      </div>
      <div className={styles.tableHeader}>
        <p>CONFIG KEY</p>
        <p>CONFIG VALUE</p>
        <p className={styles.smallHeader}>DATE ADDED</p>
        <p className={styles.smallHeader}>LAST EDITED</p>
        <p>ACTIONS</p>
      </div>
      <div className={styles.list}>
        {(isLoading || !configs) && <div>Loading...</div>}
        {!isLoading && configs && !configs.length && (
          <div>No configurations found.</div>
        )}
        {configs &&
          officiants &&
          configs.map(config => (
            <div className={styles.item} key={config.key}>
              <p className={styles.key}>{config.key}</p>
              {config.key === 'church_minister' ? (
                <div>
                  <OfficiantSelect
                    officiants={officiants}
                    selected={
                      editedKey === config.key
                        ? editedValue || config.value
                        : config.value
                    }
                    setOfficiant={setEditedValue}
                    callback={() => setEditedKey(config.key)}
                  />
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    value={
                      editedKey === config.key
                        ? editedValue || config.value
                        : config.value
                    }
                    onChange={e => {
                      setEditedKey(config.key);
                      setEditedValue(e.target.value);
                    }}
                    disabled={
                      editedKey === config.key && (isLoading || isSubmitting)
                    }
                  />
                </div>
              )}
              <p className={styles.shortValue}>
                {formatDateISO(config.createdAt)}
              </p>
              <p className={styles.shortValue}>
                {formatDateISO(config.updatedAt)}
              </p>
              <div className={styles.actions}>
                <button
                  onClick={() => updateConfig(config.key)}
                  disabled={
                    isLoading ||
                    isSubmitting ||
                    !editedValue ||
                    editedKey !== config.key
                  }>
                  Save
                </button>
                <button
                  className="iconButton"
                  onClick={() => setConfigToDelete(config)}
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
        isOpen={!!configToDelete}
        onClose={() => setConfigToDelete(null)}
        onConfirm={() => configToDelete && deleteConfig(configToDelete.key)}>
        <div className={styles.deleteModal}>
          <p>Are you sure you want to delete configuration:</p>
          <p>{configToDelete?.key}</p>
        </div>
      </ConfirmModal>
    </div>
  );
};

export default Settings;
