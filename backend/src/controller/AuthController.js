import { all } from 'axios';
import authJwt from '../middleware/authJwt.js';
import { logoutToken } from '../security/tokenManager.js';
import AuthService from '../services/AuthService.js';

async function signUp(req, res, next) {
  try {
    const result = await AuthService.signUp(req.body);
    res.status(201).json({
      success: true,
      message: 'User Created Successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await AuthService.login(req.body);
    res.status(200).json({
      success: true,
      message: 'User Logged In Successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const { id } = req.params;
    const result = await AuthService.getUserById(id);
    res.status(200).json({
      success: true,
      message: 'User Found Successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function logoutUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    logoutToken(token);
    res.status(200).json({
      success: true,
      message: 'User Logged Out Successfully',
    });
  } catch (error) {
    next(error);
  }
}

async function checkEmail(req, res, next) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
        data: null,
      });
    }
    const exists = await AuthService.checkUserAndGenerateOTP(email);

    res.status(200).json({
      success: true,
      message: exists ? 'Email is Verified' : 'Email Not Verified',
      data: exists,
    });
  } catch (error) {
    next(error);
  }
}
async function DeleteUser(req, res, next) {
  try {
    const userId = req.params.id;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'Id Can not be null',
        data: null,
      });
    }
    const resp = await AuthService.DeleteUser(userId);
    return res.status(200).json({
      success: true,
      message: resp,
      data: null,
    });
  } catch (error) {
    next(error);
  }
}
async function getAllUsers(req, res, next) {
  try {
    const allUsers = await AuthService.getAllUsers();
    return res.status(200).json({
      success: true,
      data: allUsers,
      message: 'All Users Fetched',
    });
  } catch (error) {
    next(error);
  }
}

export default {
  signUp,
  login,
  getUser,
  logoutUser,
  checkEmail,
  DeleteUser,
  getAllUsers,
};
