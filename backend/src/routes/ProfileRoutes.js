import { Router } from 'express';
import upload from '../utils/upload.js';
import ProfileController from '../controller/ProfileController.js';
import authJwt from '../middleware/authJwt.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: API endpoints for managing user profile images
 */

/**
 * @swagger
 * /user/{userId}/profile:
 *   post:
 *     summary: Upload or update a user's profile image
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose profile image is being uploaded
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Profile image file to upload (JPEG/PNG)
 *     responses:
 *       201:
 *         description: Profile image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile image uploaded successfully
 *                 imageUrl:
 *                   type: string
 *                   example: /uploads/profiles/abc123.jpg
 *       400:
 *         description: Invalid or missing image file
 *       401:
 *         description: Unauthorized, missing or invalid token
 *       500:
 *         description: Internal server error
 */
router.post(
  '/:userId/profile',
  upload.single('file'),
  authJwt,
  ProfileController.uploadProfileImage,
);

/**
 * @swagger
 * /user/profile/{userId}:
 *   get:
 *     summary: Get a user's profile image
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose profile image to retrieve
 *     responses:
 *       200:
 *         description: Successfully retrieved the user's profile image
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 imageUrl:
 *                   type: string
 *                   example: /uploads/profiles/abc123.jpg
 *       401:
 *         description: Unauthorized, missing or invalid token
 *       404:
 *         description: Profile image not found
 *       500:
 *         description: Internal server error
 */
router.get('/profile/:userId', authJwt, ProfileController.getImage);

const profileRoutes = router;
export default profileRoutes;
