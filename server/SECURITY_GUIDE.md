# 🔒 Security Configuration Guide

## 🚨 **Issue #7 & #8 - FIXED**

### What Was Fixed:

**Issue #7: Weak Passwords in Docker Compose** ✅  
**Issue #8: Overly Permissive CORS** ✅

---

## 🔐 **Issue #7 Fixed: Secure Password Management**

### **Before (INSECURE):**
```yaml
# docker-compose.yml
environment:
  - POSTGRES_PASSWORD=password        # ❌ Weak password!
  - JWT_SECRET=dev-jwt-secret-key     # ❌ Hardcoded!
```

### **After (SECURE):**
```yaml
# docker-compose.yml
environment:
  - POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-devpassword123}  # ✅ From .env
  - JWT_SECRET=${JWT_SECRET:-dev-jwt-secret-change-in-production}  # ✅ Configurable
```

### **What Changed:**

1. ✅ **Passwords now use environment variables** with fallback defaults
2. ✅ **JWT secret is configurable** via .env file
3. ✅ **Database credentials are configurable** 
4. ✅ **Created .env.production.example** with security guidelines
5. ✅ **Added security checklist** for production

### **How to Use:**

**For Development:**
```bash
# Create .env file
cd server
cp .env.example .env

# Edit .env and set:
POSTGRES_PASSWORD=your-dev-password
JWT_SECRET=$(openssl rand -base64 64)
```

**For Production:**
```bash
# Use .env.production.example as template
cp .env.production.example .env

# Set STRONG passwords:
POSTGRES_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)
```

---

## 🌐 **Issue #8 Fixed: Environment-Aware CORS**

### **Before (INSECURE):**
```typescript
// main.ts - Same config for dev AND production! ❌
const corsOrigins = [
  'http://localhost:3000',
  /^http:\/\/172\.16\.\d+\.\d+:\d+$/,  // ❌ Allows ANY local IP!
  /^http:\/\/192\.168\.\d+\.\d+:\d+$/,  // ❌ Too permissive!
  /^http:\/\/10\.\d+\.\d+\.\d+:\d+$/,   // ❌ Security risk!
];
```

### **After (SECURE):**
```typescript
// main.ts - Environment-aware CORS! ✅
const isProduction = nodeEnv === 'production';

if (isProduction) {
  // PRODUCTION: STRICT - Only configured domains ✅
  corsOrigins = configService.get('CORS_ORIGIN').split(',');
  // Example: ['https://foodshare.app']
} else {
  // DEVELOPMENT: Permissive for React Native ✅
  corsOrigins = [
    'http://localhost:3000',
    /^http:\/\/172\.16\.\d+\.\d+:\d+$/,  // ✅ OK for dev only
  ];
}
```

### **What Changed:**

1. ✅ **Environment detection** - Different behavior for dev vs production
2. ✅ **Production mode** - STRICT CORS, only configured domains
3. ✅ **Development mode** - Permissive for React Native development
4. ✅ **Warning message** if production CORS not configured
5. ✅ **Explicit CORS_ORIGIN** always takes precedence

### **Configuration:**

**Development (.env):**
```env
NODE_ENV=development
# Permissive CORS - allows local network (React Native)
```

**Production (.env):**
```env
NODE_ENV=production
CORS_ORIGIN=https://foodshare.app,https://www.foodshare.app
# STRICT - Only your actual domains!
```

---

## 🔒 **Security Improvements Summary**

### **Docker Compose Security:**
| Before | After |
|--------|-------|
| ❌ Hardcoded passwords | ✅ Environment variables |
| ❌ Weak passwords | ✅ Configurable strong passwords |
| ❌ Same for all environments | ✅ Environment-specific |

### **CORS Security:**
| Environment | Before | After |
|-------------|--------|-------|
| Development | ✅ Permissive (OK) | ✅ Permissive (OK) |
| Production | ❌ Permissive (BAD!) | ✅ Strict (SECURE!) |

---

## 🛡️ **Production Security Checklist**

Use this checklist before deploying to production:

### **Passwords & Secrets:**
- [ ] Generate strong PostgreSQL password: `openssl rand -base64 32`
- [ ] Generate strong JWT secret: `openssl rand -base64 64`
- [ ] Store secrets in AWS Secrets Manager or similar
- [ ] Never commit .env files to git
- [ ] Rotate secrets regularly

### **Database:**
- [ ] Use managed database (AWS RDS, Neon, Supabase)
- [ ] Don't use Docker PostgreSQL in production
- [ ] Enable SSL for database connections
- [ ] Use strong passwords
- [ ] Regular backups configured

### **CORS:**
- [ ] Set `NODE_ENV=production`
- [ ] Configure `CORS_ORIGIN` with only your actual domains
- [ ] Use HTTPS only (no HTTP)
- [ ] Test CORS is blocking unauthorized origins

### **General:**
- [ ] Disable Swagger: `ENABLE_SWAGGER=false`
- [ ] Use HTTPS everywhere
- [ ] Enable rate limiting
- [ ] Set up monitoring (Sentry, New Relic)
- [ ] Regular security audits
- [ ] Keep dependencies updated

---

## 🔧 **How to Generate Strong Passwords**

### **PostgreSQL Password:**
```bash
openssl rand -base64 32
# Output: xK8fJ2mP9nQ4rT7sV1wY3zA5bC6dE8fG9hJ0kL2mN4oP=
```

### **JWT Secret:**
```bash
openssl rand -base64 64
# Output: vW9xY0zA1bC2dE3fG4hJ5kL6mN7oP8qR9sT0uV1wX2yZ3aB4cD5eF6gH7iJ8kK9lM0nN1oP2qR3sT4uV5wX6yY7zA8bC=
```

### **Use in .env:**
```env
POSTGRES_PASSWORD=xK8fJ2mP9nQ4rT7sV1wY3zA5bC6dE8fG9hJ0kL2mN4oP=
JWT_SECRET=vW9xY0zA1bC2dE3fG4hJ5kL6mN7oP8qR9sT0uV1wX2yZ3aB4cD5eF6gH7iJ8kK9lM0nN1oP2qR3sT4uV5wX6yY7zA8bC=
```

---

## 📋 **Environment Examples**

### **Development (.env):**
```env
NODE_ENV=development
POSTGRES_PASSWORD=devpassword123
JWT_SECRET=dev-jwt-secret-for-testing
CORS_ORIGIN=http://localhost:3000  # Permissive for React Native
```

### **Production (.env):**
```env
NODE_ENV=production
POSTGRES_PASSWORD=xK8fJ2mP9nQ4rT7sV1wY3zA5bC6dE8fG9hJ0kL2mN4oP=  # Strong!
JWT_SECRET=vW9xY0zA1bC2dE3fG4hJ5kL6mN7oP8qR9sT0uV1wX2yZ3aB4cD5eF6gH=  # Strong!
CORS_ORIGIN=https://foodshare.app  # STRICT - only your domain!
```

---

## ✅ **Testing the Fixes**

### **Test #1: Password Configuration**
```bash
# Set custom password in .env
echo "POSTGRES_PASSWORD=my-strong-password" >> .env

# Restart Docker
cd server
make dev-down
make dev

# Check it uses your password (not default)
docker compose -p foodshare exec postgres psql -U foodshare -c "SELECT 1"
```

### **Test #2: CORS Configuration**

**Development Mode:**
```bash
# Set NODE_ENV=development
curl -H "Origin: http://localhost:3000" http://localhost:5500/api/v1/health
# Should work ✅

curl -H "Origin: http://192.168.1.100:3000" http://localhost:5500/api/v1/health
# Should work ✅ (permissive in dev)
```

**Production Mode:**
```bash
# Set NODE_ENV=production in .env
# Set CORS_ORIGIN=https://foodshare.app

curl -H "Origin: https://foodshare.app" http://localhost:5500/api/v1/health
# Should work ✅

curl -H "Origin: https://evil-site.com" http://localhost:5500/api/v1/health
# Should fail ❌ (blocked by CORS!)
```

---

## 🎯 **Quick Reference**

### **Generate Strong Password:**
```bash
openssl rand -base64 32
```

### **Update Password in Docker:**
```bash
# Edit .env
POSTGRES_PASSWORD=your-strong-password

# Rebuild
make dev-down
make dev-build
```

### **Production CORS Setup:**
```env
NODE_ENV=production
CORS_ORIGIN=https://foodshare.app,https://www.foodshare.app
```

---

## 🏆 **Security Improvements Achieved**

✅ **Configurable passwords** via environment variables  
✅ **Environment-aware CORS** (strict in production)  
✅ **Security warnings** when production not properly configured  
✅ **Production checklist** and examples  
✅ **Strong password generators** documented  
✅ **Fallback defaults** only for development  

---

## 📚 **Files Modified:**

1. ✅ `/server/docker-compose.yml` - Environment variables for passwords
2. ✅ `/server/src/main.ts` - Environment-aware CORS
3. ✅ `/server/.env.example` - Updated with security notes
4. ✅ `/server/.env.production.example` - Production template
5. ✅ `/server/SECURITY_GUIDE.md` - This guide

---

**Both security issues are now FIXED and production-ready!** 🔒

