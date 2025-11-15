# Quick Start Guide - TNP Dashboard

> Simple placement management system with all backend in one file (server.js)
> Uses native MongoDB driver - no schemas, just direct operations!

## Get Started in 3 Steps

### Step 1: Start the Application

**Using Docker (Recommended):**
```bash
docker-compose up --build
```

**Or without Docker:**
```bash
npm install
npm start
```

### Step 2: Initialize Admin User

Open a new terminal and run:
```bash
npm run init-admin
```

### Step 3: Open the Application

Open your browser and go to: `http://localhost:3000`

---

## Test the System

### 1. Create a Test Student

1. Click on "Student" portal (opens student.html)
2. Click "Register here" link
3. Fill the registration form:
   - Name: John Doe
   - Email: john@student.com
   - Password: password123
   - Roll Number: CS001
   - Branch: CSE
   - CGPA: 8.5
   - Phone: 1234567890
3. Click Register
4. You'll be redirected back to student.html
5. Login with the credentials (form at the top)
6. Dashboard will appear below the login form
7. Upload a resume (any PDF/DOC file)

### 2. Register a Test Company

1. Go back to home page
2. Click on "Company" portal (opens company.html)
3. Click "Register here" link
4. Fill the registration form:
   - Company Name: Tech Corp
   - Email: hr@techcorp.com
   - Password: password123
   - Phone: 9876543210
   - Website: https://techcorp.com
   - Description: Leading tech company
5. Click Register
6. **Note:** Company needs admin approval before login

### 3. Login as Admin and Approve Company

1. Go back to home page
2. Click on "Admin" portal
3. Login with admin credentials:
   - Email: admin@tnp.com
   - Password: admin123
4. You'll see "Tech Corp" in pending approvals
5. Click "Approve" button
6. Check the statistics dashboard

### 4. Company Posts a Job

1. Open a new tab or go back to home
2. Click "Company" portal
3. Login with company credentials (hr@techcorp.com / password123)
4. Dashboard appears below
5. Fill the "Post New Job" form:
   - Job Title: Software Engineer
   - Job Type: Placement
   - Description: Full-time software developer position
   - Minimum CGPA: 7.0
   - Branches: CSE, IT
   - Salary: 10 LPA
   - Location: Bangalore
   - Deadline: (select a future date)
6. Click "Post Job"

### 5. Student Applies for Job

1. Go to student portal (if logged out, login as john@student.com)
2. In the dashboard (below login form), scroll to "Available Jobs & Internships"
3. You should see the "Software Engineer" job
4. Click "Apply" button

### 6. Company Reviews and Shortlists

1. Go back to company dashboard
2. Scroll to "Posted Jobs"
3. Click "View Applicants" on the Software Engineer job
4. You'll see John Doe's application with resume link
5. Click "Shortlist" or "Select" button

### 7. Admin Generates Offer Letter

1. Go to admin dashboard
2. Scroll to "Generate Offer Letter" section
3. Fill the form:
   - Student Email: john@student.com
   - Company: Tech Corp
   - Job: Software Engineer
4. Click "Generate Offer Letter"

### 8. Student Views Offer and Submits Feedback

1. Go back to student dashboard
2. Scroll to "My Offer Letters"
3. View the generated offer letter
4. Scroll to "Submit Feedback" section
5. Fill feedback about the company
6. Submit

### 9. Admin Views Complete Statistics

1. Go to admin dashboard
2. View all statistics:
   - Total Students: 1
   - Placed Students: 1
   - Total Companies: 1
   - Total Applications: 1
   - Placement Rate: 100%
3. View all feedback in the bottom section

---

## Default Ports

- Application: `http://localhost:3000`
- MongoDB: `mongodb://localhost:27017`

## Stopping the Application

**Docker:**
```bash
docker-compose down
```

**Without Docker:**
Press `Ctrl+C` in the terminal

---

## Need Help?

Refer to the main [README.md](README.md) for detailed documentation.

