# Security Best Practices

This document outlines security considerations and best practices for the Ride Sharing Microservices platform.

## Current Security Measures

### 1. Authentication

#### JWT (JSON Web Tokens)
- **Implementation**: JWT-based authentication with 1-hour expiry
- **Token Storage**: Cookies and Authorization header support
- **Payload**: Contains only user/captain ID, no sensitive data

```javascript
// Token generation
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { 
    expiresIn: '1h' 
});
```

#### Token Blacklisting
- **Purpose**: Enables secure logout functionality
- **Implementation**: Blacklisted tokens stored in MongoDB
- **Expiry**: Auto-deleted after 1 hour (matching JWT expiry)

### 2. Password Security

#### Bcrypt Hashing
- **Algorithm**: bcrypt with 10 salt rounds
- **Implementation**: All passwords hashed before storage
- **Comparison**: Secure comparison using bcrypt.compare()

```javascript
// Hash password
const hash = await bcrypt.hash(password, 10);

// Verify password
const isMatch = await bcrypt.compare(inputPassword, storedHash);
```

### 3. Data Protection

#### Password Field Security
- **Schema Setting**: `select: false` on password fields
- **Effect**: Passwords not returned in normal queries
- **Explicit Access**: Requires `.select('+password')`

```javascript
const userSchema = new mongoose.Schema({
    password: {
        type: String,
        required: true,
        select: false  // Never return by default
    }
});
```

#### Response Sanitization
- **Implementation**: Password removed from response objects
- **Method**: `delete user._doc.password`

---

## Security Recommendations for Production

### 1. Environment Variables

**⚠️ CRITICAL: Change all secrets before deploying!**

```env
# ❌ DON'T use in production
JWT_SECRET=secret123

# ✅ DO use strong secrets
JWT_SECRET=8f9e7d6c5b4a3210fedcba9876543210abcdef123456789

# Generate strong secrets:
# Node.js: require('crypto').randomBytes(64).toString('hex')
# OpenSSL: openssl rand -hex 64
```

### 2. HTTPS/TLS

```javascript
// Enable HTTPS in production
const https = require('https');
const fs = require('fs');

const options = {
    key: fs.readFileSync('path/to/private-key.pem'),
    cert: fs.readFileSync('path/to/certificate.pem')
};

https.createServer(options, app).listen(443);
```

### 3. CORS Configuration

```javascript
const cors = require('cors');

// ❌ DON'T allow all origins in production
app.use(cors());

// ✅ DO restrict to specific origins
app.use(cors({
    origin: ['https://yourdomain.com', 'https://app.yourdomain.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 4. Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

// API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
});

app.use('/api/', apiLimiter);

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5, // 5 attempts per 15 minutes
    skipSuccessfulRequests: true
});

app.use('/user/login', authLimiter);
app.use('/captain/login', authLimiter);
```

### 5. Input Validation

```javascript
const { body, validationResult } = require('express-validator');

// Validation middleware
const validateRegistration = [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('name').trim().isLength({ min: 2, max: 50 }),
    
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

router.post('/register', validateRegistration, userController.register);
```

### 6. SQL/NoSQL Injection Prevention

```javascript
// ✅ DO: Use Mongoose (built-in protection)
const user = await userModel.findOne({ email });

// ❌ DON'T: Build queries from strings
const query = `db.users.find({ email: "${req.body.email}" })`;
```

### 7. XSS Protection

```javascript
const helmet = require('helmet');
const xss = require('xss-clean');

// Set security headers
app.use(helmet());

// Sanitize user input
app.use(xss());
```

### 8. Request Size Limits

```javascript
// Limit request body size
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));
```

### 9. Security Headers

```javascript
const helmet = require('helmet');

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
}));
```

### 10. MongoDB Security

```javascript
// Use authentication
mongoose.connect('mongodb://username:password@localhost:27017/dbname', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    authSource: 'admin'
});

// Enable MongoDB encryption at rest (in MongoDB config)
// security:
//   enableEncryption: true
//   encryptionKeyFile: /path/to/keyfile
```

### 11. Logging & Monitoring

```javascript
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});

// Log authentication attempts
logger.info('Login attempt', { email: req.body.email, ip: req.ip });

// Log errors (but not sensitive data!)
logger.error('Login failed', { error: error.message, ip: req.ip });
```

### 12. Error Handling

```javascript
// ❌ DON'T expose internal errors
res.status(500).json({ message: error.stack });

// ✅ DO use generic error messages
res.status(500).json({ message: 'Internal server error' });

// Log detailed errors server-side
console.error('Error details:', error);
```

### 13. Dependency Security

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Use tools like Snyk
npm install -g snyk
snyk test
```

### 14. API Key Protection

```javascript
// Never expose API keys in client-side code
// ❌ DON'T
const apiKey = 'sk-1234567890';

// ✅ DO: Keep in environment variables
const apiKey = process.env.EXTERNAL_API_KEY;
```

### 15. Database Connection Security

```javascript
// ❌ DON'T expose connection strings
console.log(process.env.MONGO_URL);

// ✅ DO mask sensitive parts in logs
const maskedUrl = process.env.MONGO_URL.replace(/\/\/.*@/, '//*****@');
console.log('Connecting to:', maskedUrl);
```

---

## Security Checklist for Production

### Before Deployment

- [ ] Change all default secrets (JWT_SECRET, etc.)
- [ ] Enable HTTPS/TLS
- [ ] Configure CORS properly
- [ ] Add rate limiting
- [ ] Add input validation
- [ ] Add request size limits
- [ ] Install security headers (Helmet)
- [ ] Enable MongoDB authentication
- [ ] Set up proper logging
- [ ] Review error messages (no sensitive data)
- [ ] Run `npm audit` and fix vulnerabilities
- [ ] Remove console.log statements
- [ ] Disable stack traces in production
- [ ] Set NODE_ENV=production
- [ ] Use reverse proxy (Nginx)
- [ ] Set up firewall rules
- [ ] Regular security updates
- [ ] Implement backup strategy

### Environment Variables

```env
# Production .env template
NODE_ENV=production
PORT=3001

# Strong JWT secret (64+ characters)
JWT_SECRET=your-very-long-and-random-secret-here

# MongoDB with authentication
MONGO_URL=mongodb://username:password@host:27017/dbname?authSource=admin

# RabbitMQ with authentication
RABBIT_URL=amqp://username:password@host:5672

# API base URL
BASE_URL=https://api.yourdomain.com

# Allowed origins for CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```

---

## Vulnerability Reporting

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. **Email**: security@yourdomain.com
3. **Include**:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will respond within 48 hours.

---

## Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)

---

## Regular Security Tasks

### Weekly
- Review application logs for suspicious activity
- Check for failed authentication attempts

### Monthly
- Run `npm audit` and update dependencies
- Review and rotate API keys
- Check for new security advisories

### Quarterly
- Security audit of codebase
- Penetration testing
- Review access controls
- Update security documentation

---

**Remember: Security is an ongoing process, not a one-time setup!**
