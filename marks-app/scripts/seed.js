// scripts/seed.js
// Run with: node scripts/seed.js
// Seeds sample student data into MongoDB

const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_results';

const SUBJECTS = [
  { id: 1, name: 'Mathematics', maxMarks: 100 },
  { id: 2, name: 'Physics', maxMarks: 100 },
  { id: 3, name: 'Chemistry', maxMarks: 100 },
  { id: 4, name: 'Computer Science', maxMarks: 100 },
  { id: 5, name: 'Electronics', maxMarks: 100 },
  { id: 6, name: 'English', maxMarks: 100 },
];

const SubjectMarkSchema = new mongoose.Schema({
  subjectId: Number,
  subjectName: String,
  maxMarks: Number,
  obtainedMarks: Number,
}, { _id: false });

const StudentSchema = new mongoose.Schema({
  usn: { type: String, unique: true, uppercase: true, trim: true },
  name: String,
  marks: [SubjectMarkSchema],
}, { timestamps: true });

const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);

const SAMPLE_STUDENTS = [
  { usn: '1MS21CS001', name: 'Aryan Sharma',   marks: [92, 88, 76, 95, 82, 90] },
  { usn: '1MS21CS002', name: 'Priya Patel',    marks: [78, 65, 72, 88, 70, 85] },
  { usn: '1MS21CS003', name: 'Rahul Verma',    marks: [55, 60, 48, 70, 52, 65] },
  { usn: '1MS21CS004', name: 'Ananya Singh',   marks: [35, 42, 30, 48, 38, 50] },
  { usn: '1MS21CS005', name: 'Kiran Reddy',    marks: [98, 95, 92, 99, 97, 96] },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✓ Connected to MongoDB:', MONGODB_URI);

  for (const s of SAMPLE_STUDENTS) {
    const marksArray = SUBJECTS.map((sub, i) => ({
      subjectId: sub.id,
      subjectName: sub.name,
      maxMarks: sub.maxMarks,
      obtainedMarks: s.marks[i],
    }));

    await Student.findOneAndUpdate(
      { usn: s.usn },
      { usn: s.usn, name: s.name, marks: marksArray },
      { upsert: true, new: true }
    );
    console.log(`  ✓ Seeded: ${s.usn} — ${s.name}`);
  }

  console.log('\n✅ Seeding complete! 5 sample students added.');
  console.log('   Try searching USNs: 1MS21CS001 through 1MS21CS005\n');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
