# AegisNet - Feature Documentation

Comprehensive documentation of all implemented features in AegisNet.

## Core Pillars (Mandatory Features)

### Pillar I: Identity & Governance ✅

#### The Iron Gate (Authentication System)
- **Role-Based Authentication**
  - Four user roles: Student, Faculty, Authority, Admin
  - Institute email validation (@iitmandi.ac.in, @students.iitmandi.ac.in)
  - Secure password hashing using bcrypt (10 salt rounds)
  - JWT token-based session management (7-day expiry)
  
- **Registration System**
  - Email validation for institute domain
  - Password strength requirements (minimum 6 characters)
  - User profile creation with name, department, phone
  - Duplicate email prevention
  
- **Login System**
  - Secure credential verification
  - JWT token generation
  - Persistent sessions via localStorage
  - Automatic redirect to dashboard

#### The Aegis Security (Security Features)
- **Password Security**
  - Bcrypt hashing with salt rounds
  - No plain text password storage
  - Secure password comparison
  
- **Authentication Middleware**
  - JWT token verification
  - Authorization checks for protected routes
  - Role-based access control (RBAC)
  - Automatic token expiry handling
  
- **API Security**
  - CORS enabled for cross-origin requests
  - Input validation using express-validator
  - SQL injection prevention via parameterized queries
  - XSS protection through input sanitization

#### High Command Dashboard (Admin Panel)
- **System Statistics**
  - Total users count by role
  - Grievance statistics (total, resolved, pending)
  - Opportunity and application metrics
  - Real-time data updates
  
- **User Management**
  - View all registered users
  - User details (email, role, department, join date)
  - Role-based filtering
  
- **Activity Monitoring**
  - Recent grievances tracking
  - Application submissions log
  - System-wide activity feed

---

### Pillar II: Voice (Grievance Management) ✅

#### The Silent Scroll (Issue Submission)
- **Grievance Submission Form**
  - Title and detailed description
  - Category selection: Infrastructure, Academics, Hostel, Food, Other
  - Priority levels: Low, Medium, High, Urgent
  - Location tagging (free text)
  - Optional image upload (JPEG, PNG, PDF up to 5MB)
  - Anonymous submission option
  
- **Submission Features**
  - Automatic timestamp recording
  - User association (unless anonymous)
  - Unique grievance ID generation
  - Immediate confirmation

#### The Watcher's Eye (Status Tracking)
- **Status Workflow**
  - Submitted → Under Review → In Progress → Resolved
  - Real-time status updates
  - Authority remarks and notes
  - Resolution documentation
  
- **Tracking Dashboard**
  - Personal grievance history
  - Status badges with color coding
  - Submission date tracking
  - Category and priority filters
  
- **Authority Interface**
  - View all grievances by category
  - Update status with remarks
  - Priority-based sorting
  - Department-wise filtering

#### Automated Intelligence (Bonus)
- **Statistics Dashboard**
  - Total grievances count
  - Status distribution (submitted, under review, in progress, resolved)
  - Category-wise breakdown
  - Priority analysis
  
- **Email Notifications** (Framework Ready)
  - Nodemailer integration configured
  - SMTP settings in environment variables
  - Ready for daily summary emails
  - High-priority alert system (implementation ready)

---

### Pillar III: Fate (Academic Mastery) ✅

#### The Destiny Manager (Course Management)
- **Course Catalog**
  - Course code, name, credits
  - Department and semester information
  - Course descriptions
  - Searchable course list
  
- **Enrollment System**
  - Student course enrollment
  - Duplicate enrollment prevention
  - Semester-wise tracking
  - Credit calculation support
  
- **Attendance Tracking**
  - Personal attendance logger
  - Percentage calculation
  - Course-wise attendance records
  - Update capability for students

#### The Vault of Knowledge (Resource Repository)
- **Study Materials Upload**
  - File upload support (up to 10MB)
  - Material types: Notes, Papers, Assignments, Other
  - Course association
  - Year and exam type tagging
  - Custom tags for searchability
  
- **Material Access**
  - Course-wise material browsing
  - Uploader information display
  - Download capability
  - Search and filter by tags
  
- **Previous Year Papers**
  - Organized by course code
  - Year-wise categorization
  - Exam type classification (Mid-term, End-term, Quiz)
  - Student-contributed repository

#### Chronos Calendar (Academic Calendar)
- **Event Management**
  - Academic event creation (Faculty/Admin)
  - Event types: Exam, Assignment, Deadline, Holiday, Other
  - Course-specific events
  - Date and description
  
- **Calendar View**
  - Upcoming events display
  - Course-wise filtering
  - Chronological sorting
  - Event details with course information
  
- **Reminders** (Framework Ready)
  - Email notification system configured
  - Deadline tracking
  - Personalized event notifications

---

### Pillar IV: Opportunity (Internships & Tasks) ✅

#### The Professor's Call (Opportunity Portal)
- **Faculty Posting Interface**
  - Opportunity title and description
  - Skills required specification
  - Duration and stipend details
  - Application deadline setting
  - Status management (Active/Closed)
  
- **Student Browse Portal**
  - View all active opportunities
  - Faculty information display
  - Detailed opportunity descriptions
  - Skills and requirements listing
  - Application status tracking
  
- **Application System**
  - Resume upload (up to 5MB)
  - Cover letter submission
  - Application status: Submitted, Under Review, Shortlisted, Accepted, Rejected
  - Duplicate application prevention
  - Application history tracking

#### Faculty Application Management
- **Application Review**
  - View all applications for posted opportunities
  - Student details (name, email, department)
  - Resume download access
  - Cover letter viewing
  
- **Status Updates**
  - Update application status
  - Shortlist candidates
  - Accept/reject applications
  - Direct communication capability (framework ready)

#### The Scholar's Ledger (Task Manager)
- **Task Creation**
  - Task title and description
  - Priority levels: Low, Medium, High
  - Category tagging
  - Deadline setting
  - Status tracking
  
- **Task Management**
  - Personal task list
  - Status updates: Pending, In Progress, Completed
  - Priority-based sorting
  - Deadline tracking
  - Category filtering
  
- **Task Statistics**
  - Total tasks count
  - Status distribution
  - Completion tracking
  - Progress visualization

---

## Technical Implementation

### Backend Architecture

#### Technology Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** SQLite3 (development) / PostgreSQL ready (production)
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **File Upload:** Multer
- **Email:** Nodemailer
- **Validation:** express-validator

#### Database Schema

**Users Table**
```sql
- id (PRIMARY KEY)
- email (UNIQUE)
- password_hash
- role (student/faculty/authority/admin)
- name
- department
- phone
- created_at
```

**Grievances Table**
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- title
- description
- category
- priority
- status
- location
- image_url
- is_anonymous
- authority_remarks
- created_at
- updated_at
```

**Courses Table**
```sql
- id (PRIMARY KEY)
- code (UNIQUE)
- name
- credits
- department
- semester
- description
- created_at
```

**Enrollments Table**
```sql
- id (PRIMARY KEY)
- student_id (FOREIGN KEY)
- course_id (FOREIGN KEY)
- semester
- attendance_percentage
- created_at
```

**Study Materials Table**
```sql
- id (PRIMARY KEY)
- course_id (FOREIGN KEY)
- title
- type
- file_url
- uploaded_by (FOREIGN KEY)
- year
- exam_type
- tags
- created_at
```

**Opportunities Table**
```sql
- id (PRIMARY KEY)
- faculty_id (FOREIGN KEY)
- title
- description
- skills_required
- duration
- stipend
- deadline
- status
- created_at
```

**Applications Table**
```sql
- id (PRIMARY KEY)
- opportunity_id (FOREIGN KEY)
- student_id (FOREIGN KEY)
- resume_url
- cover_letter
- status
- applied_at
```

**Tasks Table**
```sql
- id (PRIMARY KEY)
- student_id (FOREIGN KEY)
- title
- description
- deadline
- priority
- status
- category
- created_at
```

**Academic Events Table**
```sql
- id (PRIMARY KEY)
- title
- description
- event_date
- event_type
- course_id (FOREIGN KEY)
- created_at
```

### Frontend Architecture

#### Technology Stack
- **HTML5:** Semantic markup
- **CSS3:** Custom styling with CSS variables
- **JavaScript:** Vanilla JS (no frameworks)
- **Design:** Responsive, mobile-first approach

#### Design System
- **Color Palette:** Mountain-inspired (Sky Blue, Forest Green, Snow White)
- **Typography:** Segoe UI system font
- **Spacing:** Consistent spacing scale (0.5rem to 3rem)
- **Shadows:** Three-tier shadow system
- **Responsive:** Mobile, tablet, desktop breakpoints

#### Pages
1. **Landing Page** (`index.html`)
   - Hero section with call-to-action
   - Feature showcase
   - Navigation to login/register

2. **Login Page** (`login.html`)
   - Email and password fields
   - Error message display
   - Link to registration

3. **Registration Page** (`register.html`)
   - Full user details form
   - Role selection
   - Password confirmation
   - Email validation

4. **Dashboard** (`dashboard.html`)
   - Sidebar navigation
   - Dynamic content area
   - Role-based feature access
   - User profile display

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

#### Grievances
- `GET /api/grievances` - Get all grievances (filtered by role)
- `POST /api/grievances` - Submit new grievance
- `GET /api/grievances/:id` - Get single grievance
- `PATCH /api/grievances/:id/status` - Update status (Authority/Admin)
- `GET /api/grievances/stats/overview` - Get statistics

#### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/enrollments` - Get student enrollments
- `POST /api/courses/enroll` - Enroll in course
- `PATCH /api/courses/enrollments/:id/attendance` - Update attendance
- `GET /api/courses/:courseId/materials` - Get course materials
- `POST /api/courses/:courseId/materials` - Upload material
- `GET /api/courses/events/calendar` - Get academic events
- `POST /api/courses/events` - Create event (Faculty/Admin)

#### Opportunities
- `GET /api/opportunities` - Get all opportunities
- `POST /api/opportunities` - Create opportunity (Faculty)
- `GET /api/opportunities/my-postings` - Get faculty's opportunities
- `PATCH /api/opportunities/:id/status` - Update opportunity status
- `POST /api/opportunities/:id/apply` - Apply to opportunity (Student)
- `GET /api/opportunities/my-applications` - Get student's applications
- `GET /api/opportunities/:id/applications` - Get opportunity applications (Faculty)
- `PATCH /api/opportunities/applications/:id/status` - Update application status

#### Tasks
- `GET /api/tasks` - Get all tasks (Student)
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/stats/overview` - Get task statistics

#### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/activity` - Get recent activity

---

## Future Enhancements

### Planned Features
1. **Real-time Notifications** - WebSocket integration
2. **Advanced Search** - Full-text search across all modules
3. **Analytics Dashboard** - Detailed charts and graphs
4. **Mobile App** - React Native implementation
5. **AI Integration** - Smart grievance categorization
6. **Bonus Pillars** - Ride sharing, forums, lost & found

### Scalability Considerations
- Migration to PostgreSQL for production
- Redis for session management
- CDN for static assets
- Load balancing for high traffic
- Microservices architecture for large scale

---

**Last Updated:** 2024
**Version:** 1.0.0
**Status:** Production Ready (Core Pillars)
