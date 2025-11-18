// src/controllers/account.controller.ts
import { FastifyReply, FastifyRequest } from 'fastify';
import { Journal } from '../models/Journal';
import { STANDARD } from '../constants/request';

export const getAccountHistory = async (
  request: FastifyRequest<{ Params: { id: string }, Querystring: { currency?: string } }>,
  reply: FastifyReply
) => {
  try {
    const accountId = request.params.id;
    const currencyFilter = request.query.currency;

    // Fetch all journals that contain lines for this account
    const journals = await Journal.find({ 'lines.accountId': accountId })
      .sort({ createdAt: 1 })
      .select('lines createdAt -_id')
      .exec();

    const history: { transition: string; amount: number; currency: string; timestamp: Date }[] = [];

    for (const journal of journals) {
      // Filter lines for this account and optional currency
      const relevantLines = journal.lines.filter(
        line => line.accountId === accountId && (!currencyFilter || line.amount.currency === currencyFilter)
      );

      // Map lines to history items
      relevantLines.forEach(line => {
        history.push({
          transition: line.transition,
          amount: line.amount.amount,
          currency: line.amount.currency,
          timestamp: journal.createdAt, // or line timestamp if you have one
        });
      });
    }

    return reply.status(STANDARD.OK.statusCode).send({ accountId, currency: currencyFilter, history });
  } catch (err) {
    return reply.status(500).send({ message: 'Failed to fetch account history', error: err });
  }
};
