import { FastifyReply, FastifyRequest } from 'fastify';
import JWT from 'jsonwebtoken';
import { utils } from '../utils';
import { ERRORS, handleServerError } from '../helpers/errors.helper';
import { STANDARD } from '../constants/request';
import { User, IUser } from '../models/User';

// DTO types for request bodies
interface IUserSignupDto {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

interface IUserLoginDto {
  email: string;
  password: string;
}

// User signup controller
export const signUp = async (
  request: FastifyRequest<{ Body: IUserSignupDto }>,
  reply: FastifyReply
) => {
  try {
    const { email, password, first_name, last_name } = request.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email }).exec();
    if (existingUser) {
      return reply.code(ERRORS.userExists.statusCode).send(ERRORS.userExists);
    }

    // Hash password
    const hashedPassword = await utils.hashPassword(10, password);

    // Create new user document
    const newUser = new User({
      email,
      password: hashedPassword,
      first_name: first_name?.trim(),
      last_name: last_name?.trim(),
      role: 'USER',
    });

    await newUser.save();

    // Generate JWT token
    const token = JWT.sign(
      { id: newUser._id.toString(), email: newUser.email },
      process.env.APP_JWT_SECRET!,
      { expiresIn: '7d' } // optional token expiry
    );

    // Exclude password before sending response
    const { password: _, ...userWithoutPassword } = newUser.toObject();

    return reply.code(STANDARD.OK.statusCode).send({
      token,
      user: userWithoutPassword,
    });
  } catch (err: any) {
    return handleServerError(reply, err);
  }
};

// User login controller
export const login = async (
  request: FastifyRequest<{ Body: IUserLoginDto }>,
  reply: FastifyReply
) => {
  try {
    const { email, password } = request.body;

    // Find user by email
    const user = await User.findOne({ email }).exec();
    if (!user) {
      return reply
        .code(ERRORS.userNotExists.statusCode)
        .send(ERRORS.userNotExists.message);
    }

    // Compare password
    const isValid = await utils.verifyPassword(password, user.password);
    if (!isValid) {
      return reply
        .code(ERRORS.userCredError.statusCode)
        .send(ERRORS.userCredError.message);
    }

    // Generate JWT token
    const token = JWT.sign(
      { id: user._id.toString(), email: user.email },
      process.env.APP_JWT_SECRET!,
      { expiresIn: '7d' }
    );

    // Exclude password before sending response
    const { password: _, ...userWithoutPassword } = user.toObject();

    return reply.code(STANDARD.OK.statusCode).send({
      token,
      user: userWithoutPassword,
    });
  } catch (err) {
    return handleServerError(reply, err);
  }
};
