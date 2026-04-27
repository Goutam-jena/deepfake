import Report from '../models/Report.js';
class ReportService {
  static async createReport(userId, reportData) {
    try {
      const report = new Report({
        userId: userId,
        reportData: reportData,
      });
      return await report.save();
    } catch (error) {
      console.error(error);
    }
  }

  static async getAllReportsByUserId(userId) {
    try {
      return await Report.find({ userId: userId }).sort({
        report_generated_at: -1,
      });
    } catch (error) {
      console.error(error);
    }
  }

  static async getReportByFileName(filename, userId) {
    try {
      // FIX: Adjusted path to match your JSON structure (reportData.data.filename)
      return await Report.findOne({
        userId: userId,
        'reportData.data.filename': filename,
      });
    } catch (error) {
      console.error('Error fetching report by filename:', error);
      throw error;
    }
  }
}
export default ReportService;
