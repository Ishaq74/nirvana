# Neill Beauty - Security Configuration Guide

## Production Security Checklist

### 🔒 HTTPS & SSL

- [ ] Force HTTPS in production
- [ ] Configure security headers
- [ ] Enable HSTS (HTTP Strict Transport Security)
- [ ] Set up CSP (Content Security Policy)

### 🛡️ Vercel Configuration

For Vercel deployment, add to `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    }
  ]
}
```

### 🔐 Environment Variables Security

- Use strong passwords for admin accounts
- Never commit API keys or secrets to Git
- Use environment variables for all sensitive data
- Enable 2FA where possible

### 📊 Database Security (PostgreSQL)

- Use managed PostgreSQL or restrict network access (IP allowlists/VPC)
- Strong credentials and least-privilege roles (separate read/write where possible)
- Regular backups (provider snapshots or `pg_dump`); verify restore procedures
- Encrypt data in transit (TLS) and at rest (provider settings)

### 🔍 Monitoring & Error Tracking

Consider integrating:

- **Sentry** for error monitoring
- **LogRocket** for user session replay
- **Google Analytics** for usage tracking

### 🛠️ Rate Limiting

For contact forms and reservations:

- Implement rate limiting to prevent spam
- Use CAPTCHA for public forms
- Monitor for unusual activity patterns

### 🎯 Quick Security Commands

```powershell
# Run security audit
npm audit

# Fix vulnerabilities (be careful with --force)
npm audit fix

# Create database backup (example) - adjust for your setup
# Requires PostgreSQL client tools (pg_dump) and DATABASE_URL_LOCAL env var
pg_dump $env:DATABASE_URL_LOCAL > backup_local.sql

# Check for environment variables
Get-ChildItem .env*
```

### 🚨 Emergency Response

If security issue detected:

1. Take site offline if necessary
2. Assess the scope of the issue
3. Fix the vulnerability
4. Review logs for unauthorized access
5. Notify affected users if needed
6. Update documentation
