# AegisNet - The Unified Digital Citadel

**Building the future of IIT Mandi's digital ecosystem**

AegisNet is a comprehensive web platform designed to unify faculty, students, and administration into a harmonious digital collective, bringing transparency, efficiency, and connectivity to campus life.

## 🏔️ Project Overview

AegisNet addresses the fragmented digital infrastructure at IIT Mandi by providing a centralized platform for:
- Secure identity management and role-based access
- Transparent grievance tracking and resolution
- Academic resource management and course tracking
- Research opportunities and internship connections
- **PLUS: Ride sharing, freelance marketplace, forums, clubs, and more!**

**🎉 ALL 7 PILLARS IMPLEMENTED - Complete platform with core and bonus features!**

## 🎯 Core Features (The Four Mandatory Pillars) ✅

### Pillar I: Identity & Governance
- **The Iron Gate**: Role-based authentication (Student, Faculty, Authority, Admin)
- **High Command Dashboard**: Admin control panel with analytics and user management
- **The Aegis Security**: RBAC, encryption, and secure data handling

### Pillar II: Voice (Grievance Management)
- **The Silent Scroll**: Anonymous/identified issue submission with categorization
- **The Watcher's Eye**: Real-time status tracking with authority remarks
- **Automated Intelligence**: Email summaries and priority alerts

### Pillar III: Fate (Academic Mastery)
- **The Destiny Manager**: Course enrollment and credit tracking
- **The Vault of Knowledge**: Repository for study materials and papers
- **Chronos Calendar**: Academic calendar with personalized reminders

### Pillar IV: Opportunity (Internships & Tasks)
- **The Professor's Call**: Faculty-posted research opportunities
- **The Scholar's Ledger**: Personal task manager for students

## 🟢 Bonus Features (The Three Expansion Pillars) ✅

### Pillar V: The Commons (Life & Trade)
- **The Caravan Pool**: Ride-sharing for coordinated travel
- **The Mercenary Guild**: Campus freelancing marketplace
- **Relic Recovery**: Lost & Found portal with image listings

### Pillar VI: Connection (Community & Safety)
- **The Hall of Echoes**: Reddit-style discussion forum
- **The Pathfinder's Map**: Interactive campus navigation
- **The Guardian's Flare**: One-tap SOS emergency system

### Pillar VII: The Spirit (Clubs & Announcements)
- **The Guild Halls**: Club management with member recruitment and events
- **The Universal Array**: University-wide announcement system

**📚 See BONUS_PILLARS.md for detailed documentation of all bonus features**

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js with Express.js
- **Database**: SQLite (for easy setup) / PostgreSQL (production ready)
- **Authentication**: JWT with bcrypt password hashing
- **Email**: Nodemailer for notifications

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation & Setup

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/aegisnet.git
cd aegisnet
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_change_this
DB_PATH=./database/aegis.db
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
INSTITUTE_EMAIL_DOMAIN=students.iitmandi.ac.in
```

### Step 4: Initialize Database
```bash
npm run init-db
```

### Step 5: Start the Server
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 👥 Test Credentials

### Admin Account
- Email: admin@iitmandi.ac.in
- Password: admin123

### Faculty Account
- Email: faculty@iitmandi.ac.in
- Password: faculty123

### Student Account
- Email: student@students.iitmandi.ac.in
- Password: student123

### Authority Account
- Email: authority@iitmandi.ac.in
- Password: authority123

## 📁 Project Structure

```
aegisnet/
├── public/              # Static files (CSS, JS, images)
│   ├── css/
│   ├── js/
│   └── images/
├── views/               # HTML templates
├── routes/              # API routes
├── controllers/         # Business logic
├── models/              # Database models
├── middleware/          # Authentication & authorization
├── database/            # Database files
├── utils/               # Helper functions
├── config/              # Configuration files
├── server.js            # Main application file
├── package.json
└── README.md
```

## 🎨 Design Philosophy

Inspired by IIT Mandi's natural Himalayan setting:
- **Day Mode**: Sky blues, forest greens, mountain whites
- **Night Mode**: Deep navy, slate grays, warm accents
- Fully responsive design for all devices
- Accessibility-first approach

## 🔒 Security Features

- JWT-based authentication
- Bcrypt password hashing
- Role-Based Access Control (RBAC)
- SQL injection prevention
- XSS protection
- CSRF token validation
- Secure session management

## 📊 Database Schema

### Users Table
- id, email, password_hash, role, name, department, created_at

### Grievances Table
- id, user_id, title, description, category, priority, status, location, image_url, is_anonymous, created_at, updated_at

### Courses Table
- id, code, name, credits, department, semester

### Enrollments Table
- id, student_id, course_id, semester, attendance_percentage

### Opportunities Table
- id, faculty_id, title, description, skills_required, duration, stipend, deadline, status

### Applications Table
- id, opportunity_id, student_id, resume_url, status, applied_at

### Tasks Table
- id, student_id, title, description, deadline, priority, status, category

## 🚧 Known Limitations

- Email functionality requires SMTP configuration
- File uploads limited to 5MB
- SQLite used for development (migrate to PostgreSQL for production)
- Real-time notifications require WebSocket implementation

## 🔮 Future Roadmap

- WebSocket integration for real-time updates
- Mobile app (React Native)
- AI-powered grievance categorization
- Advanced analytics dashboard
- Integration with existing institute systems
- Bonus pillars implementation (Ride sharing, Forums, etc.)

## 👨‍💻 Development

### Run in Development Mode
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

### Build for Production
```bash
npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📧 Contact

For queries and support:
- Project Repository: [GitHub Link]
- Email: support@aegisnet.iitmandi.ac.in

## 🙏 Acknowledgments

- IIT Mandi community for inspiration and feedback
- All contributors who helped shape this platform
- The Digital Architects team

---

**Built with ❤️ for IIT Mandi**

*"Uniting the citadel, one pillar at a time"*
