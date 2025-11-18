import { FastifyRequest, FastifyReply } from 'fastify';
import { utils } from '../utils';
import { User } from '../models/User';
import { ERRORS } from './errors.helper';

// Check if token exists and is valid
export const checkValidRequest = async (request: FastifyRequest, reply: FastifyReply) => {
  const token = utils.getTokenFromHeader(request.headers.authorization);
  if (!token) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send(ERRORS.unauthorizedAccess.message);
  }

  const decoded = utils.verifyToken(token);
  if (!decoded) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send(ERRORS.unauthorizedAccess.message);
  }

  request['authUser'] = { id: decoded.id, email: decoded.email };
};

// Check if user exists in DB
export const checkValidUser = async (request: FastifyRequest, reply: FastifyReply) => {
  const authUser = request['authUser'];
  if (!authUser || !authUser.id) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send(ERRORS.unauthorizedAccess.message);
  }

  const user = await User.findById(authUser.id).exec();
  if (!user) {
    return reply.code(ERRORS.unauthorizedAccess.statusCode).send(ERRORS.unauthorizedAccess.message);
  }

  request['authUser'] = {
    id: user._id.toString(),
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
  };
};
