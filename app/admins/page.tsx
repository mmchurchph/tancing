'use client';

import React, { useCallback, useState } from 'react';

import { useApi } from '@/hooks';
import { AdminDocument } from '@/interfaces/admin';

import styles from './Admins.module.scss';

const Admins = () => {
  const { isLoading, fetchPost } = useApi('/api/admins');

  const [admins, setAdmins] = useState(new Map<string, AdminDocument>());
  const [name, setName] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const updateName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotice('');
    setName(e.target.value);
  };

  const createAdmin = useCallback(async () => {
    const response = await fetchPost({ name });

    if (response.name) {
      setAdmins(prev => {
        const updated = new Map(prev);
        updated.set(response.adminId, response);
        return updated;
      });
      setNotice(`${response.name} has been added as an admin!`);
    } else if (response.error) {
      setNotice(response.error);
    }

    setName('');
  }, [fetchPost, name]);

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
        <button onClick={createAdmin} disabled={isLoading || name.length === 0}>
          Create Admin
        </button>
        {<p className={styles.notice}>{notice}</p>}
      </div>
      <div className={styles.adminList}>
        <p>Total Admins: {admins.size}</p>
      </div>
    </div>
  );
};

export default Admins;
