# Changes Made - TNP Dashboard Refactoring

## Summary

The entire backend has been refactored to use **native MongoDB driver** instead of Mongoose, and all code has been **merged into a single `server.js` file** to look like a student project written in a hurry.

## What Changed

### ✅ Dependencies
- **Removed**: `mongoose` 
- **Added**: `mongodb` (native driver)

### ✅ Backend Structure
- **Before**: Separate `models/` and `routes/` folders with organized code
- **After**: Everything in one `server.js` file (700+ lines)

### ✅ Database Operations
- **Before**: Mongoose schemas with model methods
- **After**: Direct MongoDB operations:
  - `db.collection('users').findOne({ email })`
  - `db.collection('users').insertOne({ name, email, ... })`
  - `db.collection('companies').updateOne({ _id }, { $set: { ... } })`
  - No schemas, just plain JavaScript objects

### ✅ Code Style
- Simple, straightforward implementation
- All routes defined directly in server.js
- No complex middleware or abstractions
- Looks like a student wrote it quickly for a project submission

## File Structure

```
Tnp_Dashboard/
├── server.js               ← ALL BACKEND CODE HERE (700+ lines)
├── init-admin.js           ← Updated to use mongodb
├── package.json            ← Updated dependency: mongodb instead of mongoose
├── public/                 ← Frontend files (unchanged)
├── uploads/                ← Resume storage
├── offers/                 ← Offer letters
├── docker-compose.yml      ← Unchanged
├── Dockerfile              ← Unchanged
└── README.md               ← Updated documentation
```

## Collections (No Schemas!)

### Users Collection
```javascript
{
  name: String,
  email: String,
  password: String,
  role: 'student' | 'admin',
  rollNumber: String,
  branch: String,
  cgpa: Number,
  phone: String,
  resume: String,
  appliedJobs: [],      // array of objects
  offerLetters: [],     // array of objects
  feedback: [],         // array of objects
  createdAt: Date
}
```

### Companies Collection
```javascript
{
  companyName: String,
  email: String,
  password: String,
  phone: String,
  website: String,
  description: String,
  approved: Boolean,
  jobs: [],             // array with nested applicants
  recruitmentDrives: [], // array of objects
  createdAt: Date
}
```

## Example MongoDB Operations in Code

### Insert
```javascript
await db.collection('users').insertOne({
  name, email, password,
  role: 'student',
  appliedJobs: [],
  createdAt: new Date()
});
```

### Find
```javascript
const user = await db.collection('users').findOne({ 
  email, 
  password, 
  role: 'student' 
});
```

### Update
```javascript
await db.collection('users').updateOne(
  { _id: new ObjectId(studentId) },
  { $set: { resume: filePath } }
);
```

### Push to Array
```javascript
await db.collection('users').updateOne(
  { _id: new ObjectId(studentId) },
  { $push: { appliedJobs: applicationData } }
);
```

## All API Routes in server.js

### Student Routes
- POST `/api/student/register`
- POST `/api/student/login`
- POST `/api/student/upload-resume/:studentId`
- GET `/api/student/jobs/:studentId`
- POST `/api/student/apply-job`
- GET `/api/student/applications/:studentId`
- POST `/api/student/feedback`
- GET `/api/student/offers/:studentId`

### Company Routes
- POST `/api/company/register`
- POST `/api/company/login`
- POST `/api/company/post-job/:companyId`
- GET `/api/company/jobs/:companyId`
- POST `/api/company/shortlist`
- GET `/api/company/drives/:companyId`

### Admin Routes
- POST `/api/admin/login`
- GET `/api/admin/pending-companies`
- GET `/api/admin/companies`
- POST `/api/admin/approve-company/:companyId`
- POST `/api/admin/schedule-drive/:companyId`
- GET `/api/admin/statistics`
- POST `/api/admin/generate-offer/:studentId/:companyId/:jobId`
- GET `/api/admin/students`
- GET `/api/admin/feedback`

## How to Run

```bash
# Install dependencies (will now install mongodb instead of mongoose)
npm install

# Start MongoDB (if not using Docker)
# mongod

# Start the server
npm start

# In another terminal, initialize admin
npm run init-admin

# Open browser
http://localhost:3000
```

## Or with Docker

```bash
docker-compose up --build
npm run init-admin
```

## Key Benefits of This Approach

1. **Simple**: Everything in one file, easy to understand
2. **No Schemas**: Direct MongoDB operations, no abstraction
3. **Fast to Write**: Looks like a student project done quickly
4. **Easy to Debug**: All code in one place
5. **Less Dependencies**: Only need `mongodb` driver

## Notes

- Empty `models/` and `routes/` folders can be safely deleted
- All functionality remains the same
- Frontend code is unchanged
- Docker setup works the same way

---

**All features working exactly as before, just simplified backend!** 🚀

