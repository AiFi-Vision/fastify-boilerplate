import { FastifyReply, FastifyRequest } from 'fastify';
import { handleServerError } from '../helpers/errors.helper';
import { STANDARD } from '../constants/request';
import { Post, IPost } from '../models/Post';
import { User } from '../models/User';

interface IPostCreateBody {
  content: string;
}

export const createPost = async (
  request: FastifyRequest<{ Body: IPostCreateBody }>,
  reply: FastifyReply
) => {
  try {
    // Get authenticated user attached by middleware
    const authUser = request['authUser'];
    if (!authUser || !authUser.id) {
      return reply.status(401).send({ message: 'Unauthorized. Please login.' });
    }

    const { content } = request.body;
    if (!content || content.trim() === '') {
      return reply.status(400).send({ message: 'Content cannot be empty.' });
    }

    // Verify user exists in DB
    const user = await User.findById(authUser.id).exec();
    if (!user) {
      return reply.status(404).send({ message: 'User not found.' });
    }

    // Create the post
    const post = new Post({
      content: content.trim(),
      created_by: user._id,
      view_count: 0,
    });

    await post.save();

    // Populate author info
    await post.populate('created_by', 'email first_name last_name');

    return reply.status(STANDARD.OK.statusCode).send({ data: post });
  } catch (err: any) {
    return handleServerError(reply, err);
  }
};
