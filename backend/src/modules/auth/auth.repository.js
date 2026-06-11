import prisma from '../../config/prisma.js';

export const authRepository = {
  findUserByEmail: (email) => prisma.user.findUnique({ where: { email } }),
  findUserById: (id) => prisma.user.findUnique({ where: { id } }),
  createUser: (data) => prisma.user.create({ data }),
  listUsers: (args = {}) => prisma.user.findMany(args)
};
