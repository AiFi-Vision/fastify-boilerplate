// src/routes/events.router.ts
import { FastifyInstance } from 'fastify';

export default async function eventsRouter(fastify: FastifyInstance) {
  fastify.post('/events', async (request, reply) => {
    console.log('Received event:', request.headers['x-journal-id'], request.body);
    return reply.status(200).send({ status: 'ok' });
  });
}
