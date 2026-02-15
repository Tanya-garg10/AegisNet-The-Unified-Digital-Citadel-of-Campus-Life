# AegisNet - Quick Start Guide

Get AegisNet running in 5 minutes! ⚡

## Prerequisites
- Node.js installed (v14+)
- Terminal/Command Prompt access

## Installation (3 Commands)

```bash
# 1. Install dependencies
npm install

# 2. Initialize database
npm run init-db

# 3. Start server
npm start
```

## Access the Platform

Open your browser: **http://localhost:3000**

## Test Credentials

### 🔑 Admin
```
Email: admin@iitmandi.ac.in
Password: admin123
```

### 👨‍🏫 Faculty
```
Email: faculty@iitmandi.ac.in
Password: faculty123
```

### 🎓 Student
```
Email: student@students.iitmandi.ac.in
Password: student123
```

### 👮 Authority
```
Email: authority@iitmandi.ac.in
Password: authority123
```

## Quick Feature Tour

### As Student:
1. Login with student credentials
2. Click "Grievances" → Submit a test grievance
3. Click "Courses" → View available courses
4. Click "Opportunities" → Browse research opportunities
5. Click "My Tasks" → Create a personal task

### As Faculty:
1. Login with faculty credentials
2. Click "Opportunities" → Post a new opportunity
3. View student applications
4. Upload study materials

### As Authority:
1. Login with authority credentials
2. Click "Grievances" → View all grievances
3. Update grievance status
4. Add resolution remarks

### As Admin:
1. Login with admin credentials
2. Click "Admin Panel" → View system statistics
3. Monitor user activity
4. Access all features

## Common Commands

```bash
# Development mode (auto-reload)
npm run dev

# Reinitialize database (fresh start)
npm run init-db

# Check for errors
npm start
```

## Project Structure

```
aegisnet/
├── views/          # HTML pages
├── public/         # CSS, JS, images
├── routes/         # API endpoints
├── config/         # Database config
├── middleware/     # Auth middleware
└── uploads/        # File uploads
```

## API Endpoints

Base URL: `http://localhost:3000/api`

### Authentication
- POST `/auth/register` - Register new user
- POST `/auth/login` - Login

### Grievances
- GET `/grievances` - List grievances
- POST `/grievances` - Submit grievance
- PATCH `/grievances/:id/status` - Update status

### Courses
- GET `/courses` - List courses
- POST `/courses/enroll` - Enroll in course
- GET `/courses/:id/materials` - Get materials

### Opportunities
- GET `/opportunities` - List opportunities
- POST `/opportunities` - Create opportunity
- POST `/opportunities/:id/apply` - Apply

### Tasks
- GET `/tasks` - List tasks
- POST `/tasks` - Create task
- PATCH `/tasks/:id` - Update task

## Troubleshooting

### Port 3000 in use?
Change PORT in `.env` file:
```env
PORT=3001
```

### Database error?
Reinitialize:
```bash
npm run init-db
```

### Can't login?
Ensure database was initialized properly.

### File upload not working?
Check that `uploads/` directories exist.

## Next Steps

1. ✅ Explore all features with test accounts
2. ✅ Read full documentation in README.md
3. ✅ Check FEATURES.md for detailed feature list
4. ✅ Review DEPLOYMENT.md for production setup
5. ✅ Customize for your institute

## Need Help?

- 📖 Full docs: README.md
- 🔧 Setup guide: SETUP.md
- 🚀 Deploy guide: DEPLOYMENT.md
- 💡 Features: FEATURES.md

## Quick Tips

- Use **Ctrl+C** to stop the server
- Database file: `database/aegis.db`
- Logs appear in terminal
- Test with different user roles
- Check browser console for errors

---

**You're all set! Start building the future of IIT Mandi! 🏔️**

*For detailed documentation, see README.md*
