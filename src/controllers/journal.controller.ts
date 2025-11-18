import { FastifyReply, FastifyRequest } from 'fastify';
import { Journal } from '../models/Journal';
import { LedgerEntry } from '../models/LedgerEntry';
import { Outbox } from '../models/Outbox';
import { handleServerError } from '../helpers/errors.helper';
import { logJournal } from '../helpers/logger';
import { STANDARD } from '../constants/request';
import { ledgerJournalTotal } from '../services/metrics';

interface IJournalLine {
  accountId: string;
  fromBucket: string;
  toBucket: string;
  side: 'debit' | 'credit';
  amount: { currency: string; amount: number };
  transition: 'reserve' | 'lock' | 'finalize' | 'release' | 'revert';
}

interface IJournalPostBody {
  journalId: string;
  idempotencyKey: string;
  lines: IJournalLine[];
}

export const postJournal = async (
  request: FastifyRequest<{ Body: IJournalPostBody }>,
  reply: FastifyReply
) => {
  const { journalId, idempotencyKey, lines } = request.body;

  try {
    // --- Idempotency check ---
    const existingJournal = await Journal.findOne({ idempotencyKey });
    if (existingJournal) {
      ledgerJournalTotal.inc({ status: 'ok' });
      logJournal(journalId, idempotencyKey, lines, 'ok');
      return reply
        .status(200)
        .send({ message: 'Journal already posted', journal: existingJournal });
    }

    // --- Chaos Mode (simulate random failure) ---
    if (process.env.CHAOS_MODE === 'true' && Math.random() < 0.3) {
      throw new Error('Chaos Mode: Simulated network failure!');
    }

    // --- Validate debit == credit ---
    const totalDebit = lines
      .filter((l) => l.side === 'debit')
      .reduce((sum, l) => sum + l.amount.amount, 0);
    const totalCredit = lines
      .filter((l) => l.side === 'credit')
      .reduce((sum, l) => sum + l.amount.amount, 0);

    if (totalDebit !== totalCredit) {
      ledgerJournalTotal.inc({ status: 'fail' });
      logJournal(journalId, idempotencyKey, lines, 'fail', new Error('Journal not balanced'));
      return reply.status(400).send({ message: 'Journal is not balanced' });
    }

    // --- Save journal ---
    const journal = new Journal({ journalId, idempotencyKey, lines });
    await journal.save();

    // --- Save ledger entries ---
    const ledgerEntries = lines.map((line) => ({
      journalId,
      idempotencyKey,
      accountId: line.accountId,
      fromBucket: line.fromBucket,
      toBucket: line.toBucket,
      side: line.side,
      transition: line.transition,
      amount: line.amount.amount,
      currency: line.amount.currency,
      timestamp: new Date(), // ensure timestamp exists
      processed: false, // for outbox event
    }));
    await LedgerEntry.insertMany(ledgerEntries);

    // --- Create outbox event ---
    const outbox = new Outbox({ journalId, payload: { journalId, lines }, status: 'pending' });
    await outbox.save();

    // --- Logging & metrics ---
    ledgerJournalTotal.inc({ status: 'ok' });
    logJournal(journalId, idempotencyKey, lines, 'ok');

    return reply.status(STANDARD.OK.statusCode).send({ message: 'Journal posted', journal });
  } catch (err: any) {
    ledgerJournalTotal.inc({ status: 'fail' });
    logJournal(journalId, idempotencyKey, lines, 'fail', err);
    return handleServerError(reply, err);
  }
};
