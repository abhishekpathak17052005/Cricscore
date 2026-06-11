import prisma from '../../config/prisma.js';

export const createCrudRepository = (modelName) => ({
  findMany: (args = {}) => prisma[modelName].findMany(args),
  findById: (id, args = {}) => prisma[modelName].findUnique({ where: { id }, ...args }),
  create: (data) => prisma[modelName].create({ data }),
  update: (id, data) => prisma[modelName].update({ where: { id }, data }),
  delete: (id) => prisma[modelName].delete({ where: { id } })
});
