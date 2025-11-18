import mongoose, { Schema, Document } from 'mongoose';

export interface IJournalLine {
  accountId: string;
  fromBucket: string;
  toBucket: string;
  side: 'debit' | 'credit';
  amount: { currency: string; amount: number };
  transition: 'reserve' | 'lock' | 'finalize' | 'release' | 'revert';
  timestamp?: Date; // optional
}

export interface IJournal extends Document {
  journalId: string;
  idempotencyKey: string;
  lines: IJournalLine[];
  createdAt: Date;
  updatedAt: Date;
}

const JournalLineSchema = new Schema<IJournalLine>(
  {
    accountId: { type: String, required: true },
    fromBucket: { type: String, required: true },
    toBucket: { type: String, required: true },
    side: { type: String, enum: ['debit', 'credit'], required: true },
    amount: {
      currency: { type: String, required: true },
      amount: { type: Number, required: true },
    },
    transition: {
      type: String,
      enum: ['reserve','lock','finalize','release','revert'],
      required: true,
    },
  },
  { _id: false }
);

const JournalSchema = new Schema<IJournal>(
  {
    journalId: { type: String, required: true },
    idempotencyKey: { type: String, required: true, unique: true },
    lines: { type: [JournalLineSchema], required: true },
  },
  { timestamps: true }
);

export const Journal = mongoose.model<IJournal>('Journal', JournalSchema);
