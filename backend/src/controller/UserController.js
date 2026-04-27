import UserServices from '../services/UserServices.js';

class UserController {
  static async getUserById(req, res) {
    try {
      const { userId } = req.params;
      const user = await UserServices.getUserById(userId);
      res.json({
        success: true,
        message: 'User Found Successfully',
        data: user,
      });
    } catch (error) {
      console.error('Get User Error:', error.message);
    }
  }

  static async updateUser(req, res) {
    try {
      const { userId } = req.params;
      const updatedUser = req.body;
      const user = await UserServices.updateUser(updatedUser, userId);
      res.json({
        success: true,
        message: 'User Updated Successfully',
        data: user,
      });
    } catch (error) {
      console.error('Update User Error:', error.message);
    }
  }
  static async updatePass(req, res) {
    try {
      const { userId } = req.params;

      // FIX: Destructure 'password' to match the frontend payload
      const { password } = req.body;

      // Safety check: ensure the password actually exists before hitting the DB
      if (!password) {
        return res.status(400).json({
          success: false,
          message: 'Password field is missing.',
        });
      }

      // Pass the extracted string to the service
      const resp = await UserServices.updatePass(password, userId);

      res.json({
        success: true,
        message: 'User Updated Successfully',
        data: resp,
      });
    } catch (error) {
      console.error('Update User Error:', error.message);
      // ALWAYS send a response in the catch block
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
}

export default UserController;
