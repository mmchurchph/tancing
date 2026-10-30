import { HydratedDocument } from 'mongoose';

export interface Config {
  key: string;
  value: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ConfigDocument = HydratedDocument<Config>;
