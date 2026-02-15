# AegisNet Deployment Guide

Complete guide for deploying AegisNet to production environments.

## Pre-Deployment Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Configure production database (PostgreSQL recommended)
- [ ] Set up SMTP for email notifications
- [ ] Configure CORS for your domain
- [ ] Enable HTTPS
- [ ] Set up file storage (AWS S3, Cloudinary, etc.)
- [ ] Configure environment variables
- [ ] Test all features thoroughly
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

## Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
JWT_SECRET=<strong-random-secret>
DB_PATH=<database-connection-string>
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=<your-email>
EMAIL_PASS=<app-password>
INSTITUTE_EMAIL_DOMAIN=students.iitmandi.ac.in
CORS_ORIGIN=https://yourdomain.com
```

## Deployment Options

### Option 1: Heroku

#### Steps:
1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create aegisnet-iitmandi`
4. Add PostgreSQL: `heroku addons:create heroku-postgresql:hobby-dev`
5. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET=your_secret
   heroku config:set NODE_ENV=production
   ```
6. Deploy: `git push heroku main`
7. Initialize database: `heroku run npm run init-db`

#### Heroku-specific files:

Create `Procfile`:
```
web: node server.js
```

### Option 2: Railway

#### Steps:
1. Sign up at [Railway.app](https://railway.app)
2. Create new project from GitHub
3. Add PostgreSQL database
4. Set environment variables in dashboard
5. Deploy automatically on git push

### Option 3: DigitalOcean App Platform

#### Steps:
1. Create DigitalOcean account
2. Create new app from GitHub
3. Configure build settings:
   - Build Command: `npm install`
   - Run Command: `npm start`
4. Add managed PostgreSQL database
5. Set environment variables
6. Deploy

### Option 4: AWS (EC2 + RDS)

#### Steps:
1. Launch EC2 instance (Ubuntu 20.04)
2. Install Node.js and npm
3. Set up RDS PostgreSQL instance
4. Clone repository
5. Install dependencies
6. Configure environment variables
7. Set up PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js --name aegisnet
   pm2 startup
   pm2 save
   ```
8. Configure Nginx as reverse proxy
9. Set up SSL with Let's Encrypt

### Option 5: Vercel (Frontend) + Railway (Backend)

#### Frontend (Vercel):
1. Deploy static files to Vercel
2. Configure API routes to point to backend

#### Backend (Railway):
1. Deploy Node.js backend to Railway
2. Configure CORS for Vercel domain

## Database Migration (SQLite to PostgreSQL)

### Install PostgreSQL adapter:
```bash
npm install pg
```

### Update database configuration:

```javascript
// config/database.js
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

module.exports = pool;
```

### Migrate schema:
Run the initialization script with PostgreSQL syntax adjustments.

## Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## SSL Setup with Let's Encrypt

```bash
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Monitoring & Logging

### PM2 Monitoring:
```bash
pm2 monit
pm2 logs aegisnet
```

### Log Management:
- Use Winston for structured logging
- Set up log rotation
- Configure error tracking (Sentry, Rollbar)

### Health Checks:
Add health check endpoint:
```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});
```

## Backup Strategy

### Database Backups:
```bash
# PostgreSQL backup
pg_dump -U username -d aegisnet > backup_$(date +%Y%m%d).sql

# Automated daily backups
0 2 * * * pg_dump -U username -d aegisnet > /backups/aegisnet_$(date +\%Y\%m\%d).sql
```

### File Backups:
- Use AWS S3 for uploaded files
- Configure automatic backups
- Test restore procedures regularly

## Performance Optimization

### Enable Compression:
```javascript
const compression = require('compression');
app.use(compression());
```

### Caching:
- Implement Redis for session storage
- Cache frequently accessed data
- Use CDN for static assets

### Database Optimization:
- Add indexes on frequently queried columns
- Use connection pooling
- Optimize queries

## Security Hardening

### Helmet.js:
```javascript
const helmet = require('helmet');
app.use(helmet());
```

### Rate Limiting:
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);
```

### CORS Configuration:
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));
```

## Post-Deployment

1. Test all features in production
2. Monitor error logs
3. Set up uptime monitoring (UptimeRobot, Pingdom)
4. Configure alerts for critical errors
5. Document deployment process
6. Train team on deployment procedures

## Rollback Procedure

If deployment fails:
1. Revert to previous git commit
2. Redeploy: `git push heroku previous-commit:main --force`
3. Restore database from backup if needed
4. Verify functionality
5. Investigate and fix issues

## Scaling Considerations

### Horizontal Scaling:
- Use load balancer
- Deploy multiple instances
- Implement session sharing (Redis)

### Vertical Scaling:
- Upgrade server resources
- Optimize database queries
- Implement caching

## Support & Maintenance

- Schedule regular updates
- Monitor security advisories
- Keep dependencies updated
- Regular performance audits
- User feedback collection

---

**Deployment Checklist Complete! 🚀**

For questions, refer to the main documentation or contact the development team.
