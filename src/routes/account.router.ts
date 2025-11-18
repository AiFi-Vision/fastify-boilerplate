// src/routes/account.router.ts
import { FastifyInstance } from 'fastify';
import { getAccountHistory } from '../controllers/account.controller';

export default async function accountRouter(fastify: FastifyInstance) {
  fastify.get('/:id/history', getAccountHistory);
}