import { Admin } from '@mmchurchph/core';

/**
 * An admin with their plain code, returned once when the admin is created or
 * their code is reset.
 */
export interface AdminWithCode {
  admin: Admin;
  code: string;
}
