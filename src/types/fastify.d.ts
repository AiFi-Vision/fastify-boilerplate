import 'fastify';
import { AuthUser } from '../models/AuthUser';

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}
