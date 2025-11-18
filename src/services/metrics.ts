import client from 'prom-client';

export const register = new client.Registry();

export const ledgerJournalTotal = new client.Counter({
  name: 'ledger_journal_total',
  help: 'Total number of ledger journals',
  labelNames: ['status'] as const,
});

export const ledgerOutboxRetriesTotal = new client.Counter({
  name: 'ledger_outbox_retries_total',
  help: 'Total number of outbox retries',
  labelNames: ['result'] as const,
});

register.registerMetric(ledgerJournalTotal);
register.registerMetric(ledgerOutboxRetriesTotal);

// Optional: expose default metrics
client.collectDefaultMetrics({ register });
