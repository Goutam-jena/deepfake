import prisma from '../config/db.js';
import { hashPassword } from '../utils/hash.js';
import ApiError from '../utils/ApiError.js';
class UserServices {
  static async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id, 10) },
    });
    if (!user) throw new ApiError(404, 'User Not Found');

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
  static async updateUser(updatedUser, userId) {
    try {
      const user = await prisma.user.update({
        where: { id: parseInt(userId, 10) },
        data: updatedUser,
      });
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        UpdatedAt: user.updatedAt,
      };
    } catch (error) {
      console.error('Error updating user', error);
    }
  }
  static async updatePass(newPassword, userId) {
    try {
      // 1. Hash the incoming password string
      const hashedPassword = await hashPassword(newPassword);

      // 2. Explicitly map the hashed password to the data object
      const user = await prisma.user.update({
        where: { id: parseInt(userId, 10) },
        data: {
          password: hashedPassword,
        },
      });

      return 'password updated !';
    } catch (error) {
      console.error('Error updating password:', error);
      // Throw the error so the Controller can send a 500 response
      throw new ApiError(500, 'Database error while updating password');
    }
  }
}

export default UserServices;
