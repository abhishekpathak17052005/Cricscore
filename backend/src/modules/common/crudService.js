import { ApiError } from '../../utils/apiError.js';

export const createCrudService = (repository, transform = (value) => value) => ({
  list: async (query) => repository.findMany(query),
  getById: async (id) => {
    const record = await repository.findById(id);
    if (!record) throw new ApiError(404, 'Record not found');
    return record;
  },
  create: async (payload) => transform(await repository.create(payload)),
  update: async (id, payload) => transform(await repository.update(id, payload)),
  remove: async (id) => repository.delete(id)
});
