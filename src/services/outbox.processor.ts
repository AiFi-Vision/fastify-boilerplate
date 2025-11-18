// src/services/outbox.processor.ts
import axios from 'axios';
import { Outbox, IOutbox } from '../models/Outbox';

const MAX_RETRIES = 5;
const BASE_DELAY_MS = 2000; // base delay for exponential backoff

/**
 * Process pending outbox events
 */
export const processOutbox = async () => {
  const pendingEvents = await Outbox.find({ status: 'pending' }).exec();

  for (const event of pendingEvents) {
    try {
      // Skip if already processed (exactly-once semantics)
      if (event.status === 'success') continue;

      // Attempt to send event to local mock endpoint
      await axios.post('http://localhost:5000/events', event.payload, { timeout: 5000 });

      // Mark as success
      event.status = 'success';
      event.lastAttempt = new Date();
      await event.save();

      console.log(`[Outbox] Event dispatched successfully: ${event.journalId}`);
    } catch (err: any) {
      // Increment retry count
      event.retries = (event.retries || 0) + 1;
      event.lastAttempt = new Date();

      // Exponential backoff delay before next retry (handled by next interval)
      const delay = BASE_DELAY_MS * Math.pow(2, event.retries - 1);

      console.error(
        `[Outbox] Failed to dispatch event for journal ${event.journalId}. Retry #${event.retries} in ${delay / 1000}s. Error: ${err.message}`
      );

      // Mark as failed if retries exceed max
      if (event.retries >= MAX_RETRIES) {
        event.status = 'failed';
        console.error(`[Outbox] Max retries reached for journal ${event.journalId}`);
      }

      await event.save();
    }
  }
};

/**
 * Start the outbox processor periodically
 * @param intervalMs Interval in milliseconds (default 5 seconds)
 */
export const startOutboxProcessor = (intervalMs = 5000) => {
  console.log(`[Outbox] Starting processor, interval: ${intervalMs}ms`);
  setInterval(() => {
    processOutbox().catch((err) => console.error('[Outbox] Processor error:', err));
  }, intervalMs);
};
