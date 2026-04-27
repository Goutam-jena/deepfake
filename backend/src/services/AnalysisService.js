import axiosClient from '../api/lib/axiosClient.js';
import ReportService from './ReportService.js';

class AnalysisService {
  static async getFileAnalysis(filename, userId) {
    try {
      const response = await axiosClient.get(`analyze/?filename=${filename}`);
      ReportService.createReport(userId, response.data);
      return response.data;
    } catch (error) {
      console.error(error);
    }
  }

  static async getReportsByuserId(userId) {
    try {
      return await ReportService.getAllReportsByUserId(userId);
    } catch (error) {
      console.error(error);
    }
  }
}
export default AnalysisService;
