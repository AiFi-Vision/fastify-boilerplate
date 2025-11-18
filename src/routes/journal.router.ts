import { FastifyInstance } from 'fastify';
import { postJournal } from '../controllers/journal.controller';

export default async function journalRouter(fastify: FastifyInstance) {
  fastify.post('/', postJournal);
}
