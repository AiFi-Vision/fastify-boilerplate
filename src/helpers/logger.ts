import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true },
  },
});

export const logJournal = (journalId: string, idempotencyKey: string, lines: any[], status: 'ok' | 'fail', error?: any) => {
  logger.info({
    txId: journalId,
    idemKey: idempotencyKey,
    transitions: lines.map(l => l.transition),
    status,
    error: error?.message || null,
  }, `Journal ${status}`);
};

export const logOutboxRetry = (journalId: string, attempt: number, result: 'success' | 'retry', error?: any) => {
  logger.info({
    txId: journalId,
    attempt,
    result,
    error: error?.message || null,
  }, `Outbox event attempt ${attempt}`);
};
