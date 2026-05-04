import mongoose from 'mongoose';

const SubjectMarkSchema = new mongoose.Schema({
  subjectId: { type: Number, required: true },
  subjectName: { type: String, required: true },
  maxMarks: { type: Number, required: true, default: 100 },
  obtainedMarks: { type: Number, min: 0, max: 100, default: null },
}, { _id: false });

const StudentSchema = new mongoose.Schema(
  {
    usn: {
      type: String,
      required: [true, 'USN is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]+$/, 'USN must contain only alphanumeric characters'],
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    marks: {
      type: [SubjectMarkSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Virtual: computed result summary (not stored in DB)
StudentSchema.virtual('summary').get(function () {
  const entered = this.marks.filter((m) => m.obtainedMarks !== null);
  const totalObtained = entered.reduce((s, m) => s + m.obtainedMarks, 0);
  const totalMax = entered.reduce((s, m) => s + m.maxMarks, 0);
  const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
  const passed = entered.filter((m) => m.obtainedMarks >= m.maxMarks * 0.4).length;
  const overallPass = entered.length > 0 && passed === entered.length;

  let grade = 'N/A';
  if (totalMax > 0) {
    if (percentage >= 90) grade = 'O';
    else if (percentage >= 80) grade = 'A+';
    else if (percentage >= 70) grade = 'A';
    else if (percentage >= 60) grade = 'B+';
    else if (percentage >= 50) grade = 'B';
    else if (percentage >= 40) grade = 'C';
    else grade = 'F';
  }

  return { totalObtained, totalMax, percentage, passed, overallPass, grade };
});

StudentSchema.set('toObject', { virtuals: true });
StudentSchema.set('toJSON', { virtuals: true });

// Prevent OverwriteModelError in Next.js hot-reload
export default mongoose.models.Student || mongoose.model('Student', StudentSchema);
