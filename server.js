const express = require('express');
const bodyParser = require('body-parser');
const { MongoClient, ObjectId } = require('mongodb');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
app.use('/offers', express.static('offers'));

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = 'tnp_dashboard';
let db;

MongoClient.connect(MONGO_URI)
  .then(client => {
    console.log('MongoDB Connected');
    db = client.db(DB_NAME);
  })
  .catch(err => console.log('MongoDB Connection Error:', err));

// File Upload Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});
const upload = multer({ storage: storage });

// ============= STUDENT ROUTES =============

// Student Registration
app.post('/api/student/register', async (req, res) => {
  try {
    const { name, email, password, rollNumber, branch, cgpa, phone } = req.body;
    
    const existing = await db.collection('users').findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = {
      name,
      email,
      password,
      rollNumber,
      branch,
      cgpa: parseFloat(cgpa),
      phone,
      role: 'student',
      resume: null,
      appliedJobs: [],
      offerLetters: [],
      feedback: [],
      createdAt: new Date()
    };

    const result = await db.collection('users').insertOne(user);
    res.json({ message: 'Registration successful', userId: result.insertedId });
  } catch (error) {
    res.status(500).json({ message: 'Error registering student', error: error.message });
  }
});

// Student Login
app.post('/api/student/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await db.collection('users').findOne({ email, password, role: 'student' });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({ message: 'Login successful', user: user });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Upload Resume
app.post('/api/student/upload-resume/:studentId', upload.single('resume'), async (req, res) => {
  try {
    const { studentId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    await db.collection('users').updateOne(
      { _id: new ObjectId(studentId) },
      { $set: { resume: req.file.path } }
    );

    res.json({ message: 'Resume uploaded successfully', resume: req.file.path });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading resume', error: error.message });
  }
});

// Get Available Jobs
app.get('/api/student/jobs/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const student = await db.collection('users').findOne({ _id: new ObjectId(studentId) });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const companies = await db.collection('companies').find({ approved: true }).toArray();
    let availableJobs = [];

    companies.forEach(company => {
      if (company.jobs && company.jobs.length > 0) {
        company.jobs.forEach(job => {
          const meetsGPA = !job.eligibility.minCGPA || student.cgpa >= job.eligibility.minCGPA;
          const meetsBranch = !job.eligibility.branches || job.eligibility.branches.length === 0 || job.eligibility.branches.includes(student.branch);
          
          if (meetsGPA && meetsBranch) {
            availableJobs.push({
              jobId: job._id,
              companyId: company._id,
              companyName: company.companyName,
              jobTitle: job.jobTitle,
              jobType: job.jobType,
              description: job.description,
              salary: job.salary,
              location: job.location,
              deadline: job.deadline,
              eligibility: job.eligibility
            });
          }
        });
      }
    });

    res.json({ jobs: availableJobs });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs', error: error.message });
  }
});

// Apply for Job
app.post('/api/student/apply-job', async (req, res) => {
  try {
    const { studentId, companyId, jobId } = req.body;
    
    const student = await db.collection('users').findOne({ _id: new ObjectId(studentId) });
    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    
    if (!student || !company) {
      return res.status(404).json({ message: 'Student or Company not found' });
    }

    const job = company.jobs.find(j => j._id.toString() === jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Add to student's applied jobs
    const application = {
      jobId: jobId,
      companyId: companyId,
      companyName: company.companyName,
      jobTitle: job.jobTitle,
      appliedDate: new Date(),
      status: 'applied'
    };

    await db.collection('users').updateOne(
      { _id: new ObjectId(studentId) },
      { $push: { appliedJobs: application } }
    );

    // Add to company's applicants
    const applicant = {
      studentId: studentId,
      studentName: student.name,
      studentEmail: student.email,
      rollNumber: student.rollNumber,
      branch: student.branch,
      cgpa: student.cgpa,
      resume: student.resume,
      appliedDate: new Date(),
      status: 'applied'
    };

    await db.collection('companies').updateOne(
      { _id: new ObjectId(companyId), 'jobs._id': new ObjectId(jobId) },
      { $push: { 'jobs.$.applicants': applicant } }
    );

    res.json({ message: 'Application submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error applying for job', error: error.message });
  }
});

// Get Student Applications
app.get('/api/student/applications/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const student = await db.collection('users').findOne({ _id: new ObjectId(studentId) });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ applications: student.appliedJobs || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
});

// Submit Feedback
app.post('/api/student/feedback', async (req, res) => {
  try {
    const { studentId, companyName, jobTitle, feedbackText, rating } = req.body;
    
    const feedback = {
      companyName,
      jobTitle,
      feedbackText,
      rating: parseInt(rating),
      submittedDate: new Date()
    };

    await db.collection('users').updateOne(
      { _id: new ObjectId(studentId) },
      { $push: { feedback: feedback } }
    );

    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting feedback', error: error.message });
  }
});

// Get Offer Letters
app.get('/api/student/offers/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const student = await db.collection('users').findOne({ _id: new ObjectId(studentId) });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ offers: student.offerLetters || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching offers', error: error.message });
  }
});

// ============= COMPANY ROUTES =============

// Company Registration
app.post('/api/company/register', async (req, res) => {
  try {
    const { companyName, email, password, phone, website, description } = req.body;
    
    const existing = await db.collection('companies').findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Company already exists' });
    }

    const company = {
      companyName,
      email,
      password,
      phone,
      website,
      description,
      approved: false,
      jobs: [],
      recruitmentDrives: [],
      createdAt: new Date()
    };

    const result = await db.collection('companies').insertOne(company);
    res.json({ message: 'Registration successful. Waiting for admin approval.', companyId: result.insertedId });
  } catch (error) {
    res.status(500).json({ message: 'Error registering company', error: error.message });
  }
});

// Company Login
app.post('/api/company/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const company = await db.collection('companies').findOne({ email, password });
    if (!company) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!company.approved) {
      return res.status(403).json({ message: 'Your company is not yet approved by admin' });
    }

    res.json({ message: 'Login successful', company: company });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Post Job
app.post('/api/company/post-job/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const { jobTitle, jobType, description, minCGPA, branches, salary, location, deadline } = req.body;
    
    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (!company.approved) {
      return res.status(403).json({ message: 'Company not approved' });
    }

    const branchesArray = Array.isArray(branches) ? branches : branches.split(',').map(b => b.trim());

    const job = {
      _id: new ObjectId(),
      jobTitle,
      jobType,
      description,
      eligibility: {
        minCGPA: parseFloat(minCGPA) || 0,
        branches: branchesArray
      },
      salary,
      location,
      deadline: new Date(deadline),
      postedDate: new Date(),
      applicants: []
    };

    await db.collection('companies').updateOne(
      { _id: new ObjectId(companyId) },
      { $push: { jobs: job } }
    );

    res.json({ message: 'Job posted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error posting job', error: error.message });
  }
});

// Get Company Jobs
app.get('/api/company/jobs/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    
    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json({ jobs: company.jobs || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs', error: error.message });
  }
});

// Shortlist Student
app.post('/api/company/shortlist', async (req, res) => {
  try {
    const { companyId, jobId, studentId, status } = req.body;
    
    // Update status in company's applicant list
    await db.collection('companies').updateOne(
      { 
        _id: new ObjectId(companyId),
        'jobs._id': new ObjectId(jobId),
        'jobs.applicants.studentId': studentId
      },
      { 
        $set: { 'jobs.$[job].applicants.$[applicant].status': status }
      },
      {
        arrayFilters: [
          { 'job._id': new ObjectId(jobId) },
          { 'applicant.studentId': studentId }
        ]
      }
    );

    // Update status in student's applied jobs
    await db.collection('users').updateOne(
      {
        _id: new ObjectId(studentId),
        'appliedJobs.companyId': companyId,
        'appliedJobs.jobId': jobId
      },
      {
        $set: { 'appliedJobs.$[app].status': status }
      },
      {
        arrayFilters: [
          { 'app.companyId': companyId, 'app.jobId': jobId }
        ]
      }
    );

    res.json({ message: 'Student status updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating student status', error: error.message });
  }
});

// Get Recruitment Drives
app.get('/api/company/drives/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    
    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json({ drives: company.recruitmentDrives || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching drives', error: error.message });
  }
});

// ============= ADMIN ROUTES =============

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const admin = await db.collection('users').findOne({ email, password, role: 'admin' });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    res.json({ message: 'Login successful', admin: admin });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Get Pending Companies
app.get('/api/admin/pending-companies', async (req, res) => {
  try {
    const companies = await db.collection('companies').find({ approved: false }).toArray();
    res.json({ companies: companies });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching companies', error: error.message });
  }
});

// Get All Companies
app.get('/api/admin/companies', async (req, res) => {
  try {
    const companies = await db.collection('companies').find().toArray();
    res.json({ companies: companies });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching companies', error: error.message });
  }
});

// Approve Company
app.post('/api/admin/approve-company/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    
    const result = await db.collection('companies').updateOne(
      { _id: new ObjectId(companyId) },
      { $set: { approved: true } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    res.json({ message: 'Company approved successfully', company: company });
  } catch (error) {
    res.status(500).json({ message: 'Error approving company', error: error.message });
  }
});

// Schedule Recruitment Drive
app.post('/api/admin/schedule-drive/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const { driveName, driveDate, venue } = req.body;
    
    const drive = {
      driveName,
      driveDate: new Date(driveDate),
      venue,
      scheduledBy: 'Admin',
      scheduledDate: new Date()
    };

    await db.collection('companies').updateOne(
      { _id: new ObjectId(companyId) },
      { $push: { recruitmentDrives: drive } }
    );

    res.json({ message: 'Recruitment drive scheduled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error scheduling drive', error: error.message });
  }
});

// Get Placement Statistics
app.get('/api/admin/statistics', async (req, res) => {
  try {
    const totalStudents = await db.collection('users').countDocuments({ role: 'student' });
    const totalCompanies = await db.collection('companies').countDocuments({ approved: true });
    
    const students = await db.collection('users').find({ role: 'student' }).toArray();
    let placedStudents = 0;
    let totalApplications = 0;
    
    students.forEach(student => {
      if (student.appliedJobs && student.appliedJobs.length > 0) {
        const hasOffer = student.appliedJobs.some(job => job.status === 'selected');
        if (hasOffer) placedStudents++;
        totalApplications += student.appliedJobs.length;
      }
    });

    const companies = await db.collection('companies').find({ approved: true }).toArray();
    let totalJobs = 0;
    companies.forEach(company => {
      if (company.jobs) {
        totalJobs += company.jobs.length;
      }
    });

    res.json({
      totalStudents,
      totalCompanies,
      placedStudents,
      totalApplications,
      totalJobs,
      placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});

// Generate Offer Letter
app.post('/api/admin/generate-offer/:studentId/:companyId/:jobId', async (req, res) => {
  try {
    const { studentId, companyId, jobId } = req.params;
    
    const student = await db.collection('users').findOne({ _id: new ObjectId(studentId) });
    const company = await db.collection('companies').findOne({ _id: new ObjectId(companyId) });
    
    if (!student || !company) {
      return res.status(404).json({ message: 'Student or Company not found' });
    }

    const job = company.jobs.find(j => j._id.toString() === jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const offerLetterContent = `
OFFER LETTER
============

Date: ${new Date().toDateString()}

Dear ${student.name},

We are pleased to offer you the position of ${job.jobTitle} at ${company.companyName}.

Position: ${job.jobTitle}
Type: ${job.jobType}
Salary: ${job.salary}
Location: ${job.location}

Student Details:
Name: ${student.name}
Roll Number: ${student.rollNumber}
Branch: ${student.branch}
CGPA: ${student.cgpa}

Please confirm your acceptance of this offer.

Sincerely,
${company.companyName}
    `;

    const offerDir = path.join(__dirname, 'offers');
    if (!fs.existsSync(offerDir)) {
      fs.mkdirSync(offerDir, { recursive: true });
    }

    const filename = `offer_${student.rollNumber}_${company.companyName}_${Date.now()}.txt`;
    const filepath = path.join(offerDir, filename);
    fs.writeFileSync(filepath, offerLetterContent);

    const offerLetter = {
      companyName: company.companyName,
      jobTitle: job.jobTitle,
      generatedDate: new Date(),
      letterPath: `offers/${filename}`
    };

    await db.collection('users').updateOne(
      { _id: new ObjectId(studentId) },
      { $push: { offerLetters: offerLetter } }
    );

    res.json({ message: 'Offer letter generated successfully', filepath: `offers/${filename}` });
  } catch (error) {
    res.status(500).json({ message: 'Error generating offer letter', error: error.message });
  }
});

// Get All Students
app.get('/api/admin/students', async (req, res) => {
  try {
    const students = await db.collection('users').find({ role: 'student' }).toArray();
    res.json({ students: students });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

// Get All Feedback
app.get('/api/admin/feedback', async (req, res) => {
  try {
    const students = await db.collection('users').find({ role: 'student' }).toArray();
    let allFeedback = [];
    
    students.forEach(student => {
      if (student.feedback && student.feedback.length > 0) {
        student.feedback.forEach(fb => {
          allFeedback.push({
            studentName: student.name,
            studentEmail: student.email,
            ...fb
          });
        });
      }
    });

    res.json({ feedback: allFeedback });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback', error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
