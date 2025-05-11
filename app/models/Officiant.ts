import mongoose, { model, Schema } from 'mongoose';

import { OfficiantDocument } from '@/interfaces/officiant';
import { getCollectionENV } from '@/lib/db';

const { MONGODB_COLLECTION_OFFICIANTS } = getCollectionENV();

const OfficiantSchema = new Schema<OfficiantDocument>(
  {
    officiantId: { type: String, required: true, unique: true },
    title: { type: String },
    firstName: { type: String, required: true },
    middleName: { type: String, required: true },
    lastName: { type: String, required: true },
    isActive: { type: Boolean, required: true },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_OFFICIANTS, versionKey: false }
);

export const OfficiantModel =
  mongoose.models.Officiant ||
  model<OfficiantDocument>('Officiant', OfficiantSchema);
