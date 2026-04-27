// AuthService.js
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { comparePassword, hashPassword } from '../utils/hash.js';
import {
  registerToken,
  activeTokenMap,
  activeTokenQueue,
  blacklist,
} from '../security/tokenManager.js';
import crypto from 'crypto';
import { MailtrapClient } from 'mailtrap'; // ✅ ES6 import

const { sign } = jwt;

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
if (!JWT_SECRET) throw new Error('JWT_SECRET is not defined');

// ✅ Mailtrap Setup (added)
const mailClient = new MailtrapClient({
  token: process.env.MAILTRAP_TOKEN,
});

const sender = {
  email: process.env.SENDER_DOMAIN,
  name: 'DeepFake',
};

/**
 * Sign up a new user
 * Auto-login after creation
 */
async function signUp({ email, password, name, role }) {
  if (!email || !password)
    throw new ApiError(400, 'Email and Password are required');

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'User Already Exists With This Email');

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, password: hashed, name, role },
  });

  const loginResponse = await login({ email, password });
  return loginResponse;
}

/**
 * Login user and return a new token
 * Revoke any previous tokens for this user
 */
async function login({ email, password }) {
  if (!email || !password)
    throw new ApiError(400, 'Email and Password are required');

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, 'Invalid Credentials');

  const valid = await comparePassword(password, user.password);
  if (!valid) throw new ApiError(401, 'Invalid Credentials');

  for (const [t, info] of activeTokenMap.entries()) {
    if (info.userId === user.id.toString()) {
      activeTokenMap.delete(t);
      blacklist.add(t);
      const idx = activeTokenQueue.indexOf(t);
      if (idx !== -1) activeTokenQueue.splice(idx, 1);
    }
  }

  const token = sign(
    { sub: user.id.toString(), email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE },
  );

  registerToken(token, user.id);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

/**
 * Optional: get user by ID
 */
async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, 'User not found');
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};
const DeleteUser = async (userId) => {
  try {
    await prisma.user.delete({
      where: { id: parseInt(userId, 10) },
    });
    return 'User Deleted';
  } catch (error) {
    if (error.code === 'P2025') {
      return { success: false, message: 'User not found' };
    }
    console.error(error);
    throw new Error('Could not delete user');
  }
};
const checkUserAndGenerateOTP = async (email) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
      select: {
        id: true,
        name: true, // ✅ added
      },
    });

    if (!user) {
      return {
        exists: false,
        message: 'No user found with this email.',
      };
    }

    const otp = generateOTP();

    // ✅ Email sending (added)
    await mailClient.send({
      from: sender,
      to: [{ email }],
      subject: 'Your OTP Code',

      text: `Hi ${user.name}, your OTP is ${otp}`,

      html: `
      <body style="margin:0; padding:0; background-color:#0f1412; font-family:Arial, sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px 0; background-color:#0f1412;">
          <tr>
            <td align="center">

              <table width="600" cellpadding="0" cellspacing="0" style="background:#141a16; border-radius:10px; border:1px solid #1f2a23;">

                <tr>
                  <td align="center" style="padding:30px; background:#101512;">
                    <h1 style="margin:0; color:#9effc7;">OTP Verification</h1>
                    <p style="color:#6f8f7c;">Secure access request</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:25px; color:#cfead9; font-size:16px; line-height:1.6;">
                    
                    <p style="margin:0 0 15px;">Hi ${user.name},</p>

                    <p style="margin:0 0 15px;">
                      Use the following OTP to proceed:
                    </p>

                    <div style="margin:20px 0; padding:20px; border:1px solid #1effa1; background:#0d1a14; border-radius:6px; text-align:center;">
                      <span style="color:#1effa1; font-size:28px; font-weight:bold; letter-spacing:4px;">
                        ${otp}
                      </span>
                    </div>

                    <p style="margin:0;">
                      This OTP is valid for a short duration. Do not share it with anyone.
                    </p>

                  </td>
                </tr>

                <tr>
                  <td align="center" style="padding:20px; font-size:12px; color:#5c7265; background:#101512;">
                    © 2026 DeepFake
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
      `,
    });

    return {
      exists: true,
      userId: user.id,
      otp: otp,
    };
  } catch (error) {
    console.error('Error checking email existence:', error);
    throw new Error('Database error while checking email');
  }
};
const getAllUsers = async () => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return users;
  } catch (error) {
    throw new Error('Failed to fetch users: ' + error.message);
  }
};
export default {
  signUp,
  login,
  getUserById,
  checkUserAndGenerateOTP,
  DeleteUser,
  getAllUsers,
};
