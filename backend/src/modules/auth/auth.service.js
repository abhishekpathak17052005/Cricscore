import bcrypt from 'bcryptjs';
import { ApiError } from '../../utils/apiError.js';
import { signToken } from '../../utils/jwt.js';
import { authRepository } from './auth.repository.js';

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

export const authService = {
  registerAdmin: async (payload) => {
    const existing = await authRepository.findUserByEmail(payload.email);
    if (existing) throw new ApiError(409, 'Email already exists');
    const password = await bcrypt.hash(payload.password, 10);
    const user = await authRepository.createUser({ name: payload.name, email: payload.email, password, role: 'ADMIN' });
    return { user: sanitizeUser(user), token: signToken({ sub: user.id, role: user.role }) };
  },
  login: async (payload) => {
    const user = await authRepository.findUserByEmail(payload.email);
    if (!user) throw new ApiError(401, 'Invalid credentials');
    const isValid = await bcrypt.compare(payload.password, user.password);
    if (!isValid) throw new ApiError(401, 'Invalid credentials');
    return { user: sanitizeUser(user), token: signToken({ sub: user.id, role: user.role }) };
  },
  listUsers: async () => authRepository.listUsers({ select: { id: true, name: true, email: true, role: true, createdAt: true } })
};
