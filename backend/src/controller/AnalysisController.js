import AnalysisService from '../services/AnalysisService.js';
import ReportService from '../services/ReportService.js';

class AnalysisController {
  static async getAnalysis(req, res) {
    try {
      const { userId, filename } = req.params;
      if (!userId) {
        return res.json({
          success: false,
          message: 'id is required',
        });
      }
      const analysis = await AnalysisService.getFileAnalysis(filename, userId);
      res.json({
        success: true,
        message: 'Analysis fetched successfully',
        data: analysis,
      });
    } catch (error) {
      console.error('Get Analysis Error:', error.message);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getReportsByUserId(req, res) {
    try {
      const { userId } = req.params;
      if (!userId) {
        return res.json({
          success: false,
          message: 'userId is required',
        });
      }
      const reports = await AnalysisService.getReportsByuserId(userId);
      res.json({
        success: true,
        message: 'Reports fetched successfully',
        data: reports,
      });
    } catch (error) {
      console.error('Get Reports Error:', error.message);
      return res.status(500).json({ error: error.message });
    }
  }
  // Get a specific report by filename
  static async getReportByFileName(req, res) {
    try {
      const { userId, filename } = req.params;

      if (!userId || !filename) {
        return res.status(400).json({
          success: false,
          message: 'userId and filename are required',
        });
      }

      const report = await ReportService.getReportByFileName(filename, userId);

      if (!report) {
        return res.status(404).json({
          success: false,
          message: 'Report not found',
        });
      }

      res.status(200).json({
        success: true,
        message: 'Report fetched successfully',
        data: report,
      });
    } catch (error) {
      console.error('Get Report Error:', error.message);
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}
export default AnalysisController;
