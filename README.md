# TNP Dashboard - Training and Placement Management System

A simple Node.js web application built with Express.js and MongoDB for managing college placement activities. This system allows students to register, upload resumes, and apply for jobs. Companies can post opportunities and shortlist candidates, while admins can manage the entire placement process.

## Features

### Student Features
- Register with personal and academic details
- Login to student dashboard
- Upload resume
- View available internships and placements
- Apply for jobs (eligibility based on CGPA and branch)
- Track application status
- View offer letters
- Submit post-placement feedback

### Company Features
- Register company profile
- Login to company dashboard (after admin approval)
- Post internship and placement opportunities
- Set eligibility criteria (CGPA, branches)
- View applicants
- Shortlist, select, or reject candidates

### Admin Features
- Login to admin dashboard
- Approve company registrations
- View placement statistics
- Schedule recruitment drives
- Generate offer letters for selected candidates
- Track all student applications
- View student feedback

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (native driver - no Mongoose)
- **Frontend**: HTML, CSS, JavaScript
- **File Upload**: Multer
- **Deployment**: Docker, Docker Compose

## Project Structure

```
Tnp_Dashboard/
├── public/
│   ├── index.html              # Home page
│   ├── student-register.html   # Student registration
│   ├── student.html            # Student login + dashboard (merged)
│   ├── company-register.html   # Company registration
│   ├── company.html            # Company login + dashboard (merged)
│   └── admin-dashboard.html    # Admin dashboard
├── uploads/             # Resume storage
├── offers/              # Offer letters storage
├── server.js            # Main server file (all routes and logic)
├── init-admin.js        # Admin initialization script
├── package.json         # Dependencies
├── Dockerfile           # Docker configuration
└── docker-compose.yml   # Docker Compose configuration
```

**Note**: 
- All backend logic is in a single `server.js` file for simplicity. No separate models or route files.
- Student and company pages have login form at the top; after login, dashboard appears below.

## Installation and Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- Docker and Docker Compose (optional)

### Method 1: Using Docker (Recommended)

1. Clone or download the project

2. Build and run with Docker Compose:
```bash
docker-compose up --build
```

3. Access the application:
   - Open browser and go to: `http://localhost:3000`

4. To stop the application:
```bash
docker-compose down
```

### Method 2: Manual Setup

1. Clone or download the project

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running on your system

4. Create required directories:
```bash
mkdir uploads offers
```

5. Start the server:
```bash
npm start
```

6. Access the application:
   - Open browser and go to: `http://localhost:3000`

## Default Admin Credentials

Before using the admin dashboard, you need to create an admin user.

### Initialize Admin (Easiest Method):

After starting the server, run:
```bash
npm run init-admin
```

This will create an admin user with:
- Email: `admin@tnp.com`
- Password: `admin123`

### Alternative Method (Manual):

You can also create admin user manually in MongoDB:

```javascript
// Connect to MongoDB and run this in mongo shell or MongoDB Compass

use tnp_dashboard

db.users.insertOne({
  name: "Admin",
  email: "admin@tnp.com",
  password: "admin123",
  role: "admin",
  createdAt: new Date()
})
```

## Usage Guide

### For Students:

1. Go to `http://localhost:3000`
2. Click on "Student" portal
3. Register with your details (name, email, roll number, branch, CGPA, etc.)
4. Login with your credentials
5. Upload your resume
6. Browse available jobs and apply
7. Track your application status
8. View offer letters (if selected)
9. Submit feedback after placement

### For Companies:

1. Go to `http://localhost:3000`
2. Click on "Company" portal
3. Register your company
4. Wait for admin approval
5. Login after approval
6. Post internship or placement opportunities
7. Set eligibility criteria (minimum CGPA, branches)
8. View applicants and their resumes
9. Shortlist, select, or reject candidates
10. View scheduled recruitment drives

### For Admin:

1. Go to `http://localhost:3000`
2. Click on "Admin" portal
3. Login with admin credentials
4. View placement statistics dashboard
5. Approve pending company registrations
6. Schedule recruitment drives for companies
7. Generate offer letters for selected students
8. View all applications and feedback
9. Monitor overall placement progress

## Database Collections

### Users Collection
Stores student and admin information (no schema, direct MongoDB operations):
- Personal details (name, email, password)
- Academic details (roll number, branch, CGPA)
- Resume path
- Applied jobs and their status (array)
- Offer letters (array)
- Feedback submitted (array)
- Role field (student/admin)

### Companies Collection
Stores company information (no schema, direct MongoDB operations):
- Company details (name, email, phone, website)
- Approval status (boolean)
- Posted jobs with eligibility criteria (array)
- Applicants for each job (nested array)
- Recruitment drives (array)

## API Endpoints

### Student Routes (`/api/student`)
- `POST /register` - Register new student
- `POST /login` - Student login
- `POST /upload-resume/:studentId` - Upload resume
- `GET /jobs/:studentId` - Get available jobs
- `POST /apply-job` - Apply for a job
- `GET /applications/:studentId` - Get student applications
- `POST /feedback` - Submit feedback
- `GET /offers/:studentId` - Get offer letters

### Company Routes (`/api/company`)
- `POST /register` - Register new company
- `POST /login` - Company login
- `POST /post-job/:companyId` - Post new job
- `GET /jobs/:companyId` - Get company jobs
- `GET /applicants/:companyId/:jobId` - Get job applicants
- `POST /shortlist` - Update candidate status
- `GET /drives/:companyId` - Get recruitment drives

### Admin Routes (`/api/admin`)
- `POST /login` - Admin login
- `GET /pending-companies` - Get pending approvals
- `GET /companies` - Get all companies
- `POST /approve-company/:companyId` - Approve company
- `POST /schedule-drive/:companyId` - Schedule recruitment drive
- `GET /statistics` - Get placement statistics
- `POST /generate-offer/:studentId/:companyId/:jobId` - Generate offer letter
- `GET /students` - Get all students
- `GET /feedback` - Get all feedback

## Notes

- This is a basic implementation without advanced security features (written like a student project)
- All backend code is in a single `server.js` file
- Uses native MongoDB driver with direct `findOne()`, `insertOne()`, `updateOne()` operations
- No Mongoose schemas - all data structures are plain JavaScript objects
- Passwords are stored in plain text (not recommended for production)
- No authorization/authentication middleware is implemented
- File uploads are stored locally
- The system automatically checks eligibility when displaying jobs to students
- Companies must be approved by admin before they can post jobs
- Offer letters are generated as simple text files

## Future Enhancements

- Add password encryption (bcrypt)
- Implement JWT-based authentication
- Add email notifications
- Improve offer letter templates (PDF generation)
- Add bulk upload for student data
- Implement advanced search and filters
- Add data export functionality
- Implement role-based access control

## Support

For any issues or questions, please contact the development team.

---

**Developed for Training and Placement Cell**

