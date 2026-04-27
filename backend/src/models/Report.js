import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    reportData: { type: mongoose.Schema.Types.Mixed, required: true },
    report_generated_at: { type: Date, default: Date.now },
  },
  { collection: 'reports' },
);

const Report = mongoose.model('Report', ReportSchema);
export default Report;
