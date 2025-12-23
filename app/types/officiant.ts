import { Document } from 'mongoose';

export interface OfficiantDocument extends Document {
  officiantId: string;
  title: string | null;
  firstName: string;
  middleName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Name {
  firstName: string;
  middleName: string;
  lastName: string;
}

export type NameType = 'first' | 'middle' | 'last';
