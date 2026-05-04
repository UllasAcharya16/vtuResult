# 🎓 Student Result Management System — EduMarks

A full-stack web application for managing student academic results, built with **Next.js 16**, **MongoDB (Mongoose)**, and vanilla CSS.

---

## 📁 Project Structure

```
marks-app/
├── scripts/
│   └── seed.js               ← Sample data seeder
├── src/
│   ├── app/
│   │   ├── page.js           ← Home / Landing (route: /)
│   │   ├── faculty/
│   │   │   └── page.js       ← Faculty Portal (route: /faculty)
│   │   ├── student/
│   │   │   └── page.js       ← Student Results (route: /student)
│   │   └── api/
│   │       ├── marks/
│   │       │   └── route.js  ← POST /api/marks, GET /api/marks?usn=
│   │       ├── results/
│   │       │   ├── route.js  ← GET/POST /api/results
│   │       │   └── [usn]/
│   │       │       └── route.js ← GET/DELETE /api/results/:usn
│   │       ├── subjects/
│   │       │   └── route.js  ← GET /api/subjects
│   │       └── faculty/
│   │           └── login/
│   │               └── route.js ← POST/DELETE /api/faculty/login
│   ├── lib/
│   │   ├── mongodb.js         ← Mongoose connection utility
│   │   └── store.js           ← (legacy in-memory store, unused)
│   └── models/
│       └── Student.js         ← Mongoose Student schema
├── .env.local                 ← Environment variables
└── package.json
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js** v18+
- **MongoDB** v6+ running locally

### 2. Install MongoDB (Ubuntu/Debian)

```bash
# Import MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod   # Auto-start on boot

# Verify
mongod --version
```

### 3. Install Project Dependencies

```bash
cd marks-app
npm install
```

### 4. Configure Environment Variables

Edit `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/student_results
FACULTY_PASSWORD=faculty123
JWT_SECRET=srms_super_secret_jwt_key_2024
```

### 5. Run the App

```bash
npm run dev
```

App available at: **http://localhost:3000**

### 6. (Optional) Seed Sample Data

After MongoDB is running:

```bash
node scripts/seed.js
```

This adds 5 sample students with USNs: `1MS21CS001` → `1MS21CS005`

---

## 🌐 Routes

| Route | Description |
|-------|-------------|
| `/` | Home — links to both portals |
| `/faculty` | Faculty login + marks entry |
| `/student` | Student result lookup by USN |

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/results?usn=XXX` | Fetch student result by USN |
| `POST` | `/api/results` | Save/update student marks |
| `GET` | `/api/results/:usn` | REST-style fetch by USN |
| `DELETE` | `/api/results/:usn` | Delete student record |
| `GET` | `/api/marks?usn=XXX` | Same as results (frontend compat) |
| `POST` | `/api/marks` | Save marks (used by faculty page) |
| `GET` | `/api/subjects` | Get subject list |
| `POST` | `/api/faculty/login` | Faculty login (returns JWT cookie) |
| `DELETE` | `/api/faculty/login` | Faculty logout |

---

## 📊 Grade System

| Grade | Percentage |
|-------|-----------|
| O (Outstanding) | ≥ 90% |
| A+ | ≥ 80% |
| A | ≥ 70% |
| B+ | ≥ 60% |
| B | ≥ 50% |
| C | ≥ 40% |
| F (Fail) | < 40% |

**Pass criteria:** ≥ 40 marks per subject (40%)

---

## 🔐 Faculty Login

- Default password: `faculty123`
- Change via `FACULTY_PASSWORD` in `.env.local`
- Session lasts 8 hours (JWT in httpOnly cookie)

---

## 🗄️ Database Schema

```js
Student {
  usn: String (unique, uppercase)   // e.g. "1MS21CS042"
  name: String
  marks: [
    {
      subjectId: Number
      subjectName: String
      maxMarks: Number              // 100
      obtainedMarks: Number         // 0–100
    }
  ]
  createdAt: Date
  updatedAt: Date
}
```
