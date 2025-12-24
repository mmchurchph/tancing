import { Document } from 'mongoose';

export interface ConfigDocument extends Document {
  key: string;
  value: string | boolean;
  createdAt: Date;
  updatedAt: Date;
}
