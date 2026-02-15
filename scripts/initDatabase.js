const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'database', 'aegis.db');
const dbDir = path.dirname(dbPath);

// Create database directory if it doesn't exist
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

console.log('🏗️  Initializing AegisNet Database...');

db.serialize(async () => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'faculty', 'authority', 'admin')),
    name TEXT NOT NULL,
    department TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Grievances table
  db.run(`CREATE TABLE IF NOT EXISTS grievances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'in_progress', 'resolved')),
    location TEXT,
    image_url TEXT,
    is_anonymous BOOLEAN DEFAULT 0,
    authority_remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Courses table
  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    credits INTEGER NOT NULL,
    department TEXT NOT NULL,
    semester TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Enrollments table
  db.run(`CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    semester TEXT NOT NULL,
    attendance_percentage REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
  )`);

  // Study materials table
  db.run(`CREATE TABLE IF NOT EXISTS study_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('notes', 'paper', 'assignment', 'other')),
    file_url TEXT NOT NULL,
    uploaded_by INTEGER NOT NULL,
    year INTEGER,
    exam_type TEXT,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
  )`);

  // Opportunities table
  db.run(`CREATE TABLE IF NOT EXISTS opportunities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    faculty_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    skills_required TEXT,
    duration TEXT,
    stipend TEXT,
    deadline DATE,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (faculty_id) REFERENCES users(id)
  )`);

  // Applications table
  db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    opportunity_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    resume_url TEXT,
    cover_letter TEXT,
    status TEXT DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'shortlisted', 'accepted', 'rejected')),
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
  )`);

  // Tasks table
  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    deadline DATE,
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed')),
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id)
  )`);

  // Academic events table
  db.run(`CREATE TABLE IF NOT EXISTS academic_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_type TEXT NOT NULL,
    course_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  )`);

  // BONUS PILLAR V: The Commons

  // Ride sharing table
  db.run(`CREATE TABLE IF NOT EXISTS rides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    destination TEXT NOT NULL,
    departure_location TEXT NOT NULL,
    departure_date DATE NOT NULL,
    departure_time TEXT NOT NULL,
    available_seats INTEGER NOT NULL,
    cost_per_person REAL,
    vehicle_type TEXT,
    contact_number TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Ride requests table
  db.run(`CREATE TABLE IF NOT EXISTS ride_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ride_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    seats_requested INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ride_id) REFERENCES rides(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Freelance gigs table
  db.run(`CREATE TABLE IF NOT EXISTS gigs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    budget REAL,
    deadline DATE,
    required_skills TEXT,
    status TEXT DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'completed', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Gig proposals table
  db.run(`CREATE TABLE IF NOT EXISTS gig_proposals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gig_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    proposal_text TEXT NOT NULL,
    proposed_amount REAL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gig_id) REFERENCES gigs(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Lost and found table
  db.run(`CREATE TABLE IF NOT EXISTS lost_found (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('lost', 'found')),
    item_name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    date DATE NOT NULL,
    image_url TEXT,
    contact_info TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'claimed', 'closed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // BONUS PILLAR VI: Connection

  // Forum posts table
  db.run(`CREATE TABLE IF NOT EXISTS forum_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    downvotes INTEGER DEFAULT 0,
    is_pinned BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Forum comments table
  db.run(`CREATE TABLE IF NOT EXISTS forum_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    downvotes INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Campus locations table
  db.run(`CREATE TABLE IF NOT EXISTS campus_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    latitude REAL,
    longitude REAL,
    building TEXT,
    floor TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Emergency SOS table
  db.run(`CREATE TABLE IF NOT EXISTS emergency_alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    location TEXT,
    latitude REAL,
    longitude REAL,
    message TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'responded', 'resolved')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // BONUS PILLAR VII: The Spirit

  // Clubs table
  db.run(`CREATE TABLE IF NOT EXISTS clubs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    faculty_advisor INTEGER,
    president_id INTEGER,
    logo_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (faculty_advisor) REFERENCES users(id),
    FOREIGN KEY (president_id) REFERENCES users(id)
  )`);

  // Club members table
  db.run(`CREATE TABLE IF NOT EXISTS club_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    club_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT DEFAULT 'member',
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (club_id) REFERENCES clubs(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  // Club events table
  db.run(`CREATE TABLE IF NOT EXISTS club_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    club_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_time TEXT,
    location TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (club_id) REFERENCES clubs(id)
  )`);

  // Announcements table
  db.run(`CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT DEFAULT 'normal' CHECK(priority IN ('low', 'normal', 'high', 'urgent')),
    target_audience TEXT DEFAULT 'all',
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  console.log('✅ Tables created successfully (including bonus pillars)');

  // Insert default users with more variety
  const adminPass = await bcrypt.hash('admin123', 10);
  const facultyPass = await bcrypt.hash('faculty123', 10);
  const studentPass = await bcrypt.hash('student123', 10);
  const authorityPass = await bcrypt.hash('authority123', 10);
  const student2Pass = await bcrypt.hash('student123', 10);
  const student3Pass = await bcrypt.hash('student123', 10);
  const student4Pass = await bcrypt.hash('student123', 10);

  const insertUser = db.prepare(`INSERT OR IGNORE INTO users (email, password_hash, role, name, department, phone) VALUES (?, ?, ?, ?, ?, ?)`);

  insertUser.run('admin@iitmandi.ac.in', adminPass, 'admin', 'System Administrator', 'Administration', '9876543200');
  insertUser.run('faculty@iitmandi.ac.in', facultyPass, 'faculty', 'Dr. Rajesh Kumar', 'Computer Science', '9876543201');
  insertUser.run('student@students.iitmandi.ac.in', studentPass, 'student', 'Arjun Sharma', 'Computer Science', '9876543202');
  insertUser.run('authority@iitmandi.ac.in', authorityPass, 'authority', 'Priya Verma', 'Infrastructure', '9876543203');
  insertUser.run('priya.student@students.iitmandi.ac.in', student2Pass, 'student', 'Priya Patel', 'Electrical Engineering', '9876543204');
  insertUser.run('rahul.student@students.iitmandi.ac.in', student3Pass, 'student', 'Rahul Mehta', 'Mechanical Engineering', '9876543205');
  insertUser.run('sneha.student@students.iitmandi.ac.in', student4Pass, 'student', 'Sneha Gupta', 'Civil Engineering', '9876543206');

  insertUser.finalize();

  console.log('✅ Default users created');

  // Insert sample courses with more details
  const insertCourse = db.prepare(`INSERT OR IGNORE INTO courses (code, name, credits, department, semester, description) VALUES (?, ?, ?, ?, ?, ?)`);

  insertCourse.run('CSE201', 'Data Structures and Algorithms', 4, 'Computer Science', 'Fall 2024', 'Learn fundamental data structures and algorithms');
  insertCourse.run('MA101', 'Calculus I', 4, 'Mathematics', 'Fall 2024', 'Differential and integral calculus');
  insertCourse.run('PH101', 'Physics I', 4, 'Physics', 'Fall 2024', 'Mechanics and thermodynamics');
  insertCourse.run('EE201', 'Digital Logic Design', 3, 'Electrical Engineering', 'Fall 2024', 'Boolean algebra and digital circuits');
  insertCourse.run('CH101', 'Chemistry', 3, 'Chemistry', 'Fall 2024', 'Basic chemistry concepts and lab work');
  insertCourse.run('HS101', 'Communication Skills', 2, 'Humanities', 'Fall 2024', 'Effective communication and presentation');

  insertCourse.finalize();

  console.log('✅ Sample courses created');

  // Insert sample clubs
  const insertClub = db.prepare(`INSERT OR IGNORE INTO clubs (name, description, category, president_id) VALUES (?, ?, ?, ?)`);

  insertClub.run('Coding Club', 'Learn and practice programming together', 'Technical', 3);
  insertClub.run('Photography Club', 'Capture the beauty of campus life', 'Cultural', 3);
  insertClub.run('Robotics Club', 'Build and compete with robots', 'Technical', 3);

  insertClub.finalize();

  // Insert sample campus locations
  const insertLocation = db.prepare(`INSERT OR IGNORE INTO campus_locations (name, category, description, building) VALUES (?, ?, ?, ?)`);

  insertLocation.run('Main Library', 'Academic', 'Central library with study areas', 'Academic Block');
  insertLocation.run('Student Mess', 'Dining', 'Main dining hall', 'Hostel Area');
  insertLocation.run('Medical Center', 'Healthcare', '24/7 medical facility', 'Admin Block');
  insertLocation.run('ATM', 'Banking', 'SBI ATM', 'Main Gate');

  insertLocation.finalize();

  // Insert sample study materials with useful live links
  const insertMaterial = db.prepare(`INSERT OR IGNORE INTO study_materials (course_id, title, type, file_url, uploaded_by, year, exam_type, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  // CSE201 - Data Structures
  insertMaterial.run(1, 'Python Official Documentation', 'notes', 'https://docs.python.org/3/tutorial/', 2, 2024, null, 'python,basics,programming');
  insertMaterial.run(1, 'GeeksforGeeks DSA Tutorial', 'notes', 'https://www.geeksforgeeks.org/data-structures/', 2, 2024, null, 'dsa,algorithms,data-structures');
  insertMaterial.run(1, 'LeetCode Practice Problems', 'other', 'https://leetcode.com/problemset/all/', 3, 2024, null, 'algorithms,practice,coding');
  insertMaterial.run(1, 'Visualgo - Algorithm Visualizations', 'other', 'https://visualgo.net/', 2, 2024, null, 'visualization,algorithms,learning');

  // MA101 - Calculus
  insertMaterial.run(2, 'Khan Academy Calculus', 'notes', 'https://www.khanacademy.org/math/calculus-1', 2, 2024, null, 'calculus,derivatives,integration');
  insertMaterial.run(2, 'Paul\'s Online Math Notes', 'notes', 'https://tutorial.math.lamar.edu/Classes/CalcI/CalcI.aspx', 2, 2024, null, 'calculus,limits,derivatives');
  insertMaterial.run(2, 'MIT OpenCourseWare Calculus', 'notes', 'https://ocw.mit.edu/courses/mathematics/', 2, 2024, null, 'calculus,mit,advanced');

  // PH101 - Physics
  insertMaterial.run(3, 'Physics LibreTexts', 'notes', 'https://phys.libretexts.org/Bookshelves/University_Physics', 2, 2024, null, 'physics,mechanics,thermodynamics');
  insertMaterial.run(3, 'HyperPhysics Concepts', 'notes', 'http://hyperphysics.phy-astr.gsu.edu/hbase/index.html', 2, 2024, null, 'physics,concepts,reference');
  insertMaterial.run(3, 'Khan Academy Physics', 'notes', 'https://www.khanacademy.org/science/physics', 2, 2024, null, 'physics,basics,videos');

  // EE201 - Digital Logic
  insertMaterial.run(4, 'Digital Logic Design Tutorial', 'notes', 'https://www.tutorialspoint.com/digital_circuits/index.htm', 2, 2024, null, 'digital-logic,circuits,boolean');
  insertMaterial.run(4, 'Logisim Circuit Simulator', 'other', 'http://www.cburch.com/logisim/', 2, 2024, null, 'simulation,circuits,tools');

  // CH101 - Chemistry
  insertMaterial.run(5, 'Chemistry LibreTexts', 'notes', 'https://chem.libretexts.org/', 2, 2024, null, 'chemistry,organic,inorganic');
  insertMaterial.run(5, 'Khan Academy Chemistry', 'notes', 'https://www.khanacademy.org/science/chemistry', 2, 2024, null, 'chemistry,basics,videos');

  // HS101 - Communication
  insertMaterial.run(6, 'Purdue OWL Writing Resources', 'notes', 'https://owl.purdue.edu/owl/purdue_owl.html', 2, 2024, null, 'writing,communication,grammar');

  insertMaterial.finalize();

  // Insert sample opportunities with real details and live links
  const insertOpp = db.prepare(`INSERT OR IGNORE INTO opportunities (faculty_id, title, description, skills_required, duration, stipend, deadline, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  insertOpp.run(2, 'Machine Learning Research Assistant', 'Work on cutting-edge ML projects in computer vision and NLP. Opportunity to publish papers and attend conferences. Learn from industry experts and contribute to real research. Apply at: https://iitmandi.ac.in/research', 'Python, TensorFlow, PyTorch, NumPy, Pandas', '6 months', '₹15,000/month', '2025-01-31', 'active');
  insertOpp.run(2, 'Full Stack Web Development Internship', 'Build production-ready web applications using MERN stack. Work on real client projects and gain industry experience. Portfolio building opportunity. More info: https://github.com/topics/mern-stack', 'React, Node.js, MongoDB, Express, REST APIs', '3 months', '₹12,000/month', '2025-01-15', 'active');
  insertOpp.run(2, 'Data Science and Analytics Project', 'Analyze large datasets and build predictive models for industry partners. Learn advanced analytics techniques. Work with real-world data. Resources: https://www.kaggle.com/', 'Python, Pandas, Scikit-learn, SQL, Data Visualization', '4 months', '₹10,000/month', '2024-12-30', 'active');
  insertOpp.run(2, 'Mobile App Development - React Native', 'Create cross-platform mobile applications using React Native. Work with modern mobile technologies and Firebase. Learn: https://reactnative.dev/', 'React Native, JavaScript, Firebase, Redux', '5 months', '₹13,000/month', '2025-02-15', 'active');
  insertOpp.run(2, 'AI/ML Internship - Computer Vision', 'Work on image processing and computer vision projects. Implement state-of-the-art deep learning models. Tutorial: https://opencv.org/', 'Python, OpenCV, Deep Learning, CNN', '4 months', '₹14,000/month', '2025-01-20', 'active');
  insertOpp.run(2, 'Backend Development - Node.js & PostgreSQL', 'Build scalable backend systems and RESTful APIs. Learn microservices architecture. Docs: https://nodejs.org/docs/', 'Node.js, PostgreSQL, Docker, Microservices', '3 months', '₹11,000/month', '2025-01-10', 'active');

  insertOpp.finalize();

  // Insert sample grievances from different students
  const insertGrievance = db.prepare(`INSERT OR IGNORE INTO grievances (user_id, title, description, category, priority, status, location, is_anonymous, authority_remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  insertGrievance.run(3, 'Broken WiFi in Hostel Block A', 'The WiFi connection in Hostel Block A has been down for 3 days. Unable to attend online classes and submit assignments. This is affecting multiple students.', 'Infrastructure', 'high', 'under_review', 'Hostel Block A', 0, 'Issue reported to IT department. Technician assigned.');
  insertGrievance.run(5, 'Poor Lighting in Library Reading Room', 'Several tube lights in the library reading room are not working. It is difficult to study in the evening. Need immediate attention.', 'Infrastructure', 'medium', 'submitted', 'Main Library', 0, null);
  insertGrievance.run(6, 'Mess Food Quality Issues', 'The quality of food served in the mess has deteriorated significantly. Multiple students have complained about hygiene and taste. Request immediate inspection.', 'Hostel', 'high', 'in_progress', 'Student Mess', 0, 'Mess committee meeting scheduled. Quality audit in progress.');
  insertGrievance.run(7, 'Broken Water Cooler in Academic Block', 'Water cooler on 2nd floor of Academic Block B is not working since last week. Students have to go to other floors for drinking water.', 'Infrastructure', 'medium', 'submitted', 'Academic Block B', 0, null);
  insertGrievance.run(3, 'Delay in Scholarship Disbursement', 'Scholarship amount for this semester has not been credited yet. It has been 2 months since the deadline. Many students are facing financial difficulties.', 'Administrative', 'urgent', 'under_review', 'Accounts Office', 0, 'Accounts department is processing pending applications. Expected resolution in 1 week.');
  insertGrievance.run(5, 'Insufficient Parking Space', 'There is not enough parking space near the academic blocks. Students are forced to park far away, causing inconvenience during bad weather.', 'Infrastructure', 'low', 'submitted', 'Academic Area', 0, null);
  insertGrievance.run(6, 'Lab Equipment Not Working', 'Several computers in the CSE lab are not functioning properly. This is affecting practical sessions and project work.', 'Academic', 'high', 'resolved', 'CSE Lab', 0, 'New computers installed. Issue resolved.');
  insertGrievance.run(7, 'Noise Pollution from Construction', 'Construction work near hostel area starts very early in the morning (6 AM). This is disturbing students\' sleep and affecting their health.', 'Infrastructure', 'medium', 'in_progress', 'Near Hostel Area', 0, 'Construction timings adjusted to start from 8 AM onwards.');

  insertGrievance.finalize();

  console.log('✅ Sample grievances created');

  // Insert sample rides
  const insertRide = db.prepare(`INSERT OR IGNORE INTO rides (user_id, destination, departure_location, departure_date, departure_time, available_seats, cost_per_person, vehicle_type, contact_number, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  insertRide.run(3, 'Chandigarh', 'IIT Mandi Main Gate', '2024-12-20', '09:00', 3, 300, 'Sedan', '9876543210', 'active');
  insertRide.run(5, 'Delhi', 'IIT Mandi Main Gate', '2024-12-22', '06:00', 2, 500, 'SUV', '9876543211', 'active');
  insertRide.run(6, 'Manali', 'IIT Mandi Campus', '2024-12-25', '10:00', 4, 200, 'Hatchback', '9876543212', 'active');
  insertRide.run(7, 'Shimla', 'IIT Mandi Main Gate', '2024-12-18', '08:00', 3, 250, 'Sedan', '9876543213', 'active');

  insertRide.finalize();

  // Insert sample gigs with more variety
  const insertGig = db.prepare(`INSERT OR IGNORE INTO gigs (user_id, title, description, category, budget, deadline, required_skills, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  insertGig.run(3, 'Python Programming Tutor Needed', 'Looking for someone to help with Python assignments, data structures, and algorithms. 2 hours per week for 1 month. Flexible timings.', 'tutoring', 2000, '2025-01-15', 'Python, Data Structures, Algorithms', 'open');
  insertGig.run(5, 'Logo Design for Coding Club', 'Need a creative and modern logo for our coding club. Should represent technology and innovation. Provide 3 design concepts.', 'design', 1500, '2024-12-10', 'Graphic Design, Illustrator, Photoshop', 'open');
  insertGig.run(6, 'Portfolio Website Development', 'Build a responsive portfolio website with React. Need clean design, smooth animations, and contact form. Include 5 project showcases.', 'coding', 3000, '2024-12-25', 'React, HTML, CSS, JavaScript', 'open');
  insertGig.run(7, 'Event Photography for Tech Fest', 'Need photographer for tech fest. 2 days event coverage with edited photos. Deliver 200+ high-quality images.', 'photography', 2500, '2024-12-15', 'Photography, Photo Editing, DSLR', 'open');
  insertGig.run(3, 'Content Writer for Blog', 'Looking for content writer to create 10 technical blog posts on web development topics. SEO optimized content required.', 'writing', 5000, '2025-01-20', 'Content Writing, SEO, Technical Writing', 'open');
  insertGig.run(5, 'Video Editing for YouTube Channel', 'Need video editor for educational YouTube channel. Edit 4 videos per month with animations and subtitles.', 'video-editing', 3500, '2025-01-10', 'Video Editing, After Effects, Premiere Pro', 'open');

  insertGig.finalize();

  // Insert sample gig proposals
  const insertProposal = db.prepare(`INSERT OR IGNORE INTO gig_proposals (gig_id, user_id, proposal_text, proposed_amount, status) VALUES (?, ?, ?, ?, ?)`);

  insertProposal.run(1, 5, 'Hi! I am a CSE senior with strong Python skills. I have tutored 5+ students before with excellent results. I can help with DSA, algorithms, and Python projects. Available on weekends and evenings.', 1800, 'pending');
  insertProposal.run(1, 6, 'Hello! I have 2 years of Python teaching experience. I can provide structured lessons with practice problems and doubt clearing sessions. Flexible with timings.', 2000, 'pending');
  insertProposal.run(2, 7, 'I am a graphic design enthusiast with experience in logo design. I will provide 3 unique concepts with unlimited revisions. Portfolio: behance.net/myportfolio', 1200, 'accepted');
  insertProposal.run(3, 3, 'I am a full-stack developer with React expertise. I can build a modern, responsive portfolio with smooth animations. Timeline: 2 weeks. Check my work: github.com/myprofile', 2800, 'pending');
  insertProposal.run(4, 5, 'Professional photographer with DSLR and editing skills. I have covered 3 college events before. Will deliver edited photos within 3 days. Sample work available.', 2300, 'pending');

  insertProposal.finalize();

  console.log('✅ Sample gig proposals created');

  // Insert more lost and found items
  const insertLostFound = db.prepare(`INSERT OR IGNORE INTO lost_found (user_id, type, item_name, description, category, location, date, contact_info, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  // Lost items
  insertLostFound.run(3, 'lost', 'Black HP Laptop', 'Black HP Pavilion laptop with CSE department sticker. Lost in library reading room. Contains important project files.', 'electronics', 'Main Library', '2024-12-01', '9876543202', 'active');
  insertLostFound.run(5, 'lost', 'Blue Water Bottle', 'Blue Milton water bottle with name written on it. Lost near mess area during lunch time.', 'personal', 'Student Mess', '2024-12-03', '9876543204', 'active');
  insertLostFound.run(6, 'lost', 'Scientific Calculator', 'Casio FX-991EX scientific calculator. Lost in MA101 classroom. Has my roll number on back.', 'stationery', 'Academic Block A', '2024-12-02', '9876543205', 'active');
  insertLostFound.run(7, 'lost', 'Red Backpack', 'Red North Face backpack with books and notes inside. Lost near sports complex. Very important.', 'bag', 'Sports Complex', '2024-11-30', '9876543206', 'active');
  insertLostFound.run(3, 'lost', 'Silver Watch', 'Silver Titan watch with black dial. Lost in hostel common room. Sentimental value.', 'accessories', 'Hostel Block B', '2024-12-04', '9876543202', 'active');

  // Found items
  insertLostFound.run(5, 'found', 'Black Umbrella', 'Found black umbrella near main gate during rain. In good condition.', 'personal', 'Main Gate', '2024-12-02', '9876543204', 'active');
  insertLostFound.run(6, 'found', 'ID Card', 'Found student ID card of Mechanical Engineering student. Name: Amit Kumar. Found in library.', 'documents', 'Main Library', '2024-12-01', '9876543205', 'claimed');
  insertLostFound.run(7, 'found', 'Wireless Mouse', 'Found Logitech wireless mouse in computer lab. Black color with USB receiver.', 'electronics', 'CSE Lab', '2024-12-03', '9876543206', 'active');
  insertLostFound.run(3, 'found', 'Notebook', 'Found spiral notebook with Physics notes. Found on bench near academic block.', 'stationery', 'Academic Block B', '2024-12-04', '9876543202', 'active');
  insertLostFound.run(5, 'found', 'Earphones', 'Found white Apple earphones near mess. In working condition.', 'electronics', 'Student Mess', '2024-12-05', '9876543204', 'active');

  insertLostFound.finalize();

  console.log('✅ Sample lost & found items created');

  // Insert sample forum posts
  const insertPost = db.prepare(`INSERT OR IGNORE INTO forum_posts (user_id, title, content, category, upvotes, downvotes) VALUES (?, ?, ?, ?, ?, ?)`);

  insertPost.run(3, 'Best places to study on campus?', 'Hey everyone! Library gets too crowded during exams. Looking for quiet places to study. Any hidden gems on campus? Please share your favorite spots!', 'campus_life', 15, 2);
  insertPost.run(3, 'Tips for CS101 Mid-term?', 'Mid-term is next week. What topics should I focus on? Any good resources or practice problems? Would appreciate any help!', 'academics', 23, 1);
  insertPost.run(3, 'Internship preparation resources', 'Starting to prepare for summer internships. What are the best resources for DSA and system design? LeetCode, GeeksforGeeks, or something else?', 'academics', 18, 0);
  insertPost.run(3, 'Weekend trek to nearby hills?', 'Planning a trek this weekend. Anyone interested in joining? We can explore the beautiful Himachal trails!', 'events', 12, 1);

  insertPost.finalize();

  // Insert sample announcements
  const insertAnn = db.prepare(`INSERT OR IGNORE INTO announcements (user_id, title, content, category, priority, target_audience) VALUES (?, ?, ?, ?, ?, ?)`);

  insertAnn.run(1, 'Mid-term Exams Schedule Released', 'The mid-term examination schedule for Fall 2024 has been released. Exams will be held from Dec 15-22. Check the academic calendar for detailed timetable and exam venues.', 'academic', 'high', 'all');
  insertAnn.run(1, 'Tech Fest 2024 - Register Now!', 'Annual tech fest Exodia is here! Register your team for coding competitions, hackathons, robotics challenges, and tech talks. Amazing prizes and certificates await!', 'events', 'normal', 'all');
  insertAnn.run(1, 'Library Timings Extended During Exams', 'Library will be open 24/7 during exam week (Dec 10-25). Make use of the extended hours for your preparation. Additional study spaces available in academic blocks.', 'administrative', 'normal', 'student');
  insertAnn.run(1, 'Guest Lecture on AI and Machine Learning', 'Join us for an exciting guest lecture by Dr. Rajesh Kumar on "Future of AI in Healthcare". Date: Dec 18, Time: 4 PM, Venue: Auditorium. All are welcome!', 'events', 'normal', 'all');

  insertAnn.finalize();

  console.log('✅ Sample bonus data created (with real content)');
  console.log('🎉 Database initialization complete!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin: admin@iitmandi.ac.in / admin123');
  console.log('Faculty: faculty@iitmandi.ac.in / faculty123');
  console.log('Student: student@students.iitmandi.ac.in / student123');
  console.log('Authority: authority@iitmandi.ac.in / authority123');

  // Close database properly after serialize completes
  setTimeout(() => {
    db.close((err) => {
      if (err) {
        console.error('\n❌ Error closing database:', err.message);
      } else {
        console.log('\n✅ Database closed successfully');
      }
      process.exit(0);
    });
  }, 100);
});
