import { Router } from 'express';
import AnalysisController from '../controller/AnalysisController.js';
import authJwt from '../middleware/authJwt.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Analysis
 *   description: API endpoints for document analysis and reports
 */

/**
 * @swagger
 * /analysis/reports/{userId}:
 *   get:
 *     summary: Get all analysis reports for a user
 *     tags: [Analysis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose reports you want to fetch
 *     responses:
 *       200:
 *         description: Successfully retrieved all reports for the user
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   reportId:
 *                     type: string
 *                   report_generated_at:
 *                     type: string
 *                     format: date-time
 *                   reportData:
 *                     type: object
 *       401:
 *         description: Unauthorized, missing or invalid JWT token
 *       404:
 *         description: No reports found for the user
 *       500:
 *         description: Internal server error
 */
router.get('/reports/:userId', authJwt, AnalysisController.getReportsByUserId);
/**
 * @swagger
 * /analysis/{userId}/{filename}:
 *   get:
 *     summary: Get detailed analysis of a specific document for a user
 *     tags: [Analysis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user whose report you want to fetch
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Filename of the document whose report you want to fetch
 *     responses:
 *       200:
 *         description: Successfully retrieved the report
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reportId:
 *                   type: string
 *                 report_generated_at:
 *                   type: string
 *                   format: date-time
 *                 reportData:
 *                   type: object
 *       401:
 *         description: Unauthorized, missing or invalid JWT token
 *       404:
 *         description: No report found for the user and document
 *       500:
 *         description: Internal server error
 */
router.get(
  '/report/:userId/:filename',
  authJwt,
  AnalysisController.getReportByFileName,
);

/**
 * @swagger
 * /analysis/{userId}/{filename}:
 *   get:
 *     summary: Get detailed analysis of a specific document for a user
 *     tags: [Analysis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the file for which to fetch analysis
 *     responses:
 *       200:
 *         description: Successfully retrieved analysis result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 filename:
 *                   type: string
 *                 result:
 *                   type: object
 *                 generated_at:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized, missing or invalid JWT token
 *       404:
 *         description: Analysis not found
 *       500:
 *         description: Internal server error
 */
router.get('/:userId/:filename', authJwt, AnalysisController.getAnalysis);

const AnalysisRoutes = router;
export default AnalysisRoutes;
