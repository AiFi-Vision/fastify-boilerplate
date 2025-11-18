// src/models/Account.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IBucketBalance {
  available: number;
  pending: number;
  escrow: number;
  outflow: number;
}

export interface IAccount extends Document {
  accountId: string;
  currency: string;
  balances: IBucketBalance;
  updatedAt: Date;
}

const AccountSchema = new Schema<IAccount>({
  accountId: { type: String, required: true },
  currency: { type: String, required: true },
  balances: {
    available: { type: Number, default: 0 },
    pending: { type: Number, default: 0 },
    escrow: { type: Number, default: 0 },
    outflow: { type: Number, default: 0 },
  },
}, { timestamps: { updatedAt: 'updatedAt' } });

export const Account = mongoose.model<IAccount>('Account', AccountSchema);
