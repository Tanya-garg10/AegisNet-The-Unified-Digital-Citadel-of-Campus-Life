# AegisNet Setup Guide

Complete step-by-step guide to get AegisNet running on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** - [Download here](https://git-scm.com/)
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/aegisnet.git
cd aegisnet
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Express.js (web framework)
- SQLite3 (database)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- And other dependencies

### 3. Environment Configuration

The `.env` file is already created with default values. You can modify it if needed:

```env
PORT=3000
JWT_SECRET=aegis_secret_key_change_in_production_2024
DB_PATH=./database/aegis.db
INSTITUTE_EMAIL_DOMAIN=students.iitmandi.ac.in
```

**Important:** Change `JWT_SECRET` to a strong random string in production!

### 4. Initialize the Database

```bash
npm run init-db
```

This command will:
- Create the SQLite database
- Set up all required tables
- Insert default test users

You should see output like:
```
🏗️  Initializing AegisNet Database...
✅ Tables created successfully
✅ Default users created
✅ Sample courses created
🎉 Database initialization complete!
```

### 5. Start the Server

```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

You should see:
```
🏔️  AegisNet server running on http://localhost:3000
📚 The Unified Digital Citadel is now online
```

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Test Credentials

Use these credentials to test different user roles:

### Admin Account
- **Email:** admin@iitmandi.ac.in
- **Password:** admin123
- **Access:** Full system access, user management, analytics

### Faculty Account
- **Email:** faculty@iitmandi.ac.in
- **Password:** faculty123
- **Access:** Post opportunities, manage applications, view grievances

### Student Account
- **Email:** student@students.iitmandi.ac.in
- **Password:** student123
- **Access:** Submit grievances, apply to opportunities, manage tasks

### Authority Account
- **Email:** authority@iitmandi.ac.in
- **Password:** authority123
- **Access:** Manage grievances, update status, add remarks

## Project Structure

```
aegisnet/
├── config/              # Configuration files
│   └── database.js      # Database connection
├── database/            # SQLite database files
│   └── aegis.db         # Main database (created after init)
├── middleware/          # Express middleware
│   └── auth.js          # Authentication & authorization
├── public/              # Static frontend files
│   ├── css/
│   │   ├── style.css
│   │   └── dashboard.css
│   └── js/
│       ├── main.js
│       ├── auth.js
│       └── dashboard.js
├── routes/              # API routes
│   ├── auth.js          # Authentication routes
│   ├── grievances.js    # Grievance management
│   ├── courses.js       # Course management
│   ├── opportunities.js # Opportunities & applications
│   ├── tasks.js         # Task management
│   └── admin.js         # Admin panel
├── scripts/             # Utility scripts
│   └── initDatabase.js  # Database initialization
├── uploads/             # File uploads
│   ├── grievances/      # Grievance images
│   ├── materials/       # Study materials
│   └── resumes/         # Student resumes
├── views/               # HTML templates
│   ├── index.html       # Landing page
│   ├── login.html       # Login page
│   ├── register.html    # Registration page
│   └── dashboard.html   # Main dashboard
├── .env                 # Environment variables
├── .gitignore          # Git ignore rules
├── package.json        # Project dependencies
├── server.js           # Main application entry
├── README.md           # Project documentation
└── SETUP.md            # This file
```

## Common Issues & Solutions

### Issue: Port 3000 already in use

**Solution:** Change the PORT in `.env` file or stop the process using port 3000:

Windows:
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

Mac/Linux:
```bash
lsof -ti:3000 | xargs kill -9
```

### Issue: Database initialization fails

**Solution:** Delete the existing database and reinitialize:

```bash
rm database/aegis.db
npm run init-db
```

### Issue: Cannot login with test credentials

**Solution:** Ensure the database was initialized properly. Check if `database/aegis.db` exists.

### Issue: File upload not working

**Solution:** Ensure upload directories exist and have proper permissions:

```bash
mkdir -p uploads/grievances uploads/materials uploads/resumes
```

## Development Tips

### Running in Development Mode

Use nodemon for auto-reload during development:

```bash
npm run dev
```

### Viewing Database Contents

You can use any SQLite browser tool like:
- [DB Browser for SQLite](https://sqlitebrowser.org/)
- [SQLite Viewer (VS Code Extension)](https://marketplace.visualstudio.com/items?itemName=alexcvzz.vscode-sqlite)

### API Testing

Use tools like:
- [Postman](https://www.postman.com/)
- [Thunder Client (VS Code Extension)](https://www.thunderclient.com/)
- curl commands

Example API call:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@students.iitmandi.ac.in","password":"student123"}'
```

## Deployment

### Deploying to Heroku

1. Create a Heroku account and install Heroku CLI
2. Login to Heroku: `heroku login`
3. Create a new app: `heroku create aegisnet`
4. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET=your_production_secret
   heroku config:set NODE_ENV=production
   ```
5. Deploy: `git push heroku main`

### Deploying to Railway

1. Create a Railway account
2. Create new project from GitHub
3. Add environment variables in Railway dashboard
4. Deploy automatically on push

### Deploying to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts

**Note:** For production, consider migrating from SQLite to PostgreSQL or MySQL for better performance and scalability.

## Next Steps

1. Customize the email domain in `.env` to match your institute
2. Configure SMTP settings for email notifications
3. Add more sample data for testing
4. Customize the UI colors and branding
5. Implement additional features from bonus pillars

## Support

For issues and questions:
- Check the main README.md
- Review the code comments
- Open an issue on GitHub

## Security Notes

- Change JWT_SECRET in production
- Use HTTPS in production
- Implement rate limiting for API endpoints
- Regular security audits
- Keep dependencies updated

---

**Happy Building! 🏔️**

Built with ❤️ for IIT Mandi
