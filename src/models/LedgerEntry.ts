// src/models/LedgerEntry.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface ILedgerEntry extends Document {
  journalId: string;            // Reference to journal
  idempotencyKey: string;       // For idempotency checks
  accountId: string;            // Account affected
  fromBucket: string;           // Source bucket (e.g., available, pending)
  toBucket: string;             // Destination bucket (e.g., pending, escrow)
  side: 'debit' | 'credit';     // Transaction side
  transition: 'reserve' | 'lock' | 'finalize' | 'release' | 'revert'; // State transition
  amount: number;               // Amount moved
  currency: string;             // Currency type
  timestamp: Date;              // When this entry occurred
  processed: boolean;           // Whether outbox/event has been dispatched
}

const LedgerEntrySchema = new Schema<ILedgerEntry>(
  {
    journalId: { type: String, required: true, index: true },
    idempotencyKey: { type: String, required: true, index: true },
    accountId: { type: String, required: true, index: true },
    fromBucket: { type: String, required: true },
    toBucket: { type: String, required: true },
    side: { type: String, enum: ['debit', 'credit'], required: true },
    transition: { 
      type: String,
      enum: ['reserve','lock','finalize','release','revert'],
      required: true
    },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    processed: { type: Boolean, default: false }, // for outbox dispatch
  },
  { timestamps: true }
);

export const LedgerEntry = mongoose.model<ILedgerEntry>('LedgerEntry', LedgerEntrySchema);
