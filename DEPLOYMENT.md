# Deployment Guide

This guide covers deployment strategies, environment configuration, and platform-specific instructions for the Loadout Dashboard.

## 🚀 Quick Deployment

### Prerequisites
- Node.js 18+ installed
- Git repository access
- Target deployment platform account

### Build Process
```bash
# Install dependencies
npm install

# Run tests
npm run test:run

# Build for production
npm run build

# Preview build locally (optional)
npm run preview
```

## 🌍 Environment Configuration

### Environment Variables

Create environment files for different deployment stages:

#### Development (.env.local)
```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3001
VITE_ENABLE_MOCK_API=true
VITE_API_TIMEOUT=5000

# Feature Flags
VITE_ENABLE_DEBUG=true
VITE_ENABLE_ANALYTICS=false

# Theme Configuration
VITE_DEFAULT_THEME=light
VITE_ENABLE_THEME_PERSISTENCE=true
```

#### Staging (.env.staging)
```bash
# API Configuration
VITE_API_BASE_URL=https://staging-api.yourapp.com
VITE_ENABLE_MOCK_API=false
VITE_API_TIMEOUT=10000

# Feature Flags
VITE_ENABLE_DEBUG=false
VITE_ENABLE_ANALYTICS=true

# Performance
VITE_ENABLE_SERVICE_WORKER=true
```

#### Production (.env.production)
```bash
# API Configuration
VITE_API_BASE_URL=https://api.yourapp.com
VITE_ENABLE_MOCK_API=false
VITE_API_TIMEOUT=10000

# Security
VITE_ENABLE_CSP=true
VITE_ENABLE_HTTPS_ONLY=true

# Performance
VITE_ENABLE_SERVICE_WORKER=true
VITE_ENABLE_COMPRESSION=true

# Analytics
VITE_ANALYTICS_ID=your-analytics-id
VITE_ENABLE_ERROR_REPORTING=true
```

### Environment Variable Reference

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_API_BASE_URL` | Base URL for API calls | `/api` | Yes |
| `VITE_ENABLE_MOCK_API` | Use mock API instead of real backend | `true` | No |
| `VITE_API_TIMEOUT` | API request timeout (ms) | `5000` | No |
| `VITE_DEFAULT_THEME` | Default theme (`light`/`dark`) | `light` | No |
| `VITE_ENABLE_DEBUG` | Enable debug logging | `false` | No |
| `VITE_ENABLE_ANALYTICS` | Enable analytics tracking | `false` | No |

## 🏗️ Platform-Specific Deployments

### Vercel (Recommended)

Vercel provides excellent support for Vite applications with zero configuration.

#### Automatic Deployment
1. **Connect Repository**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your Git repository

2. **Configure Build Settings**
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "installCommand": "npm install",
     "devCommand": "npm run dev"
   }
   ```

3. **Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add production environment variables
   - Set different values for Preview and Production

4. **Deploy**
   - Push to main branch for production
   - Create PR for preview deployments

#### Manual Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

#### Vercel Configuration (vercel.json)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### Netlify

#### Automatic Deployment
1. **Connect Repository**
   - Go to [Netlify Dashboard](https://app.netlify.com/)
   - Click "New site from Git"
   - Connect your repository

2. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `18`

3. **Redirects Configuration**
   Create `public/_redirects`:
   ```
   /*    /index.html   200
   ```

#### Manual Deployment
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

#### Netlify Configuration (netlify.toml)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### AWS S3 + CloudFront

#### S3 Setup
```bash
# Install AWS CLI
aws configure

# Create S3 bucket
aws s3 mb s3://your-app-bucket

# Enable static website hosting
aws s3 website s3://your-app-bucket --index-document index.html --error-document index.html

# Upload build files
aws s3 sync dist/ s3://your-app-bucket --delete
```

#### CloudFront Configuration
```json
{
  "Origins": [{
    "DomainName": "your-app-bucket.s3.amazonaws.com",
    "Id": "S3-your-app-bucket",
    "S3OriginConfig": {
      "OriginAccessIdentity": ""
    }
  }],
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-your-app-bucket",
    "ViewerProtocolPolicy": "redirect-to-https",
    "Compress": true
  },
  "CustomErrorResponses": [{
    "ErrorCode": 404,
    "ResponseCode": 200,
    "ResponsePagePath": "/index.html"
  }]
}
```

### Docker Deployment

#### Dockerfile
```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Handle client-side routing
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Cache static assets
        location /assets/ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }
}
```

#### Docker Commands
```bash
# Build image
docker build -t loadout-dashboard .

# Run container
docker run -p 3000:80 loadout-dashboard

# Docker Compose
docker-compose up -d
```

#### docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
```

### GitHub Pages

#### GitHub Actions Workflow (.github/workflows/deploy.yml)
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Run tests
      run: npm run test:run

    - name: Build
      run: npm run build
      env:
        VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      if: github.ref == 'refs/heads/main'
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

## 🔧 Performance Optimization

### Build Optimization

#### Vite Configuration (vite.config.ts)
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  
  build: {
    // Enable source maps for production debugging
    sourcemap: true,
    
    // Optimize chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          charts: ['recharts'],
          utils: ['date-fns', 'clsx', 'tailwind-merge']
        }
      }
    },
    
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'recharts']
  }
});
```

### Asset Optimization

#### Image Optimization
```bash
# Install image optimization tools
npm install -D vite-plugin-imagemin imagemin-webp

# Add to vite.config.ts
import { defineConfig } from 'vite';
import viteImagemin from 'vite-plugin-imagemin';

export default defineConfig({
  plugins: [
    viteImagemin({
      webp: {
        quality: 80
      },
      mozjpeg: {
        quality: 80
      }
    })
  ]
});
```

### Caching Strategy

#### Service Worker (sw.js)
```javascript
const CACHE_NAME = 'loadout-dashboard-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        return response || fetch(event.request);
      })
  );
});
```

## 🔒 Security Configuration

### Content Security Policy

#### CSP Headers
```javascript
// Add to your server configuration
const cspDirectives = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'"],
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  'font-src': ["'self'", 'https://fonts.gstatic.com'],
  'img-src': ["'self'", 'data:', 'https:'],
  'connect-src': ["'self'", 'https://api.yourapp.com']
};
```

### HTTPS Configuration

#### SSL Certificate (Let's Encrypt)
```bash
# Install Certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 Monitoring and Analytics

### Error Tracking

#### Sentry Integration
```typescript
// src/lib/monitoring.ts
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});

export { Sentry };
```

### Performance Monitoring

#### Web Vitals
```typescript
// src/lib/analytics.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric) {
  // Send to your analytics service
  console.log(metric);
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

## 🚨 Troubleshooting

### Common Deployment Issues

#### Build Failures
```bash
# Clear cache and rebuild
rm -rf node_modules/.vite
rm -rf dist
npm install
npm run build
```

#### Environment Variable Issues
```bash
# Check environment variables are loaded
console.log(import.meta.env);

# Ensure variables start with VITE_
VITE_API_URL=https://api.example.com  # ✅ Correct
API_URL=https://api.example.com       # ❌ Won't work
```

#### Routing Issues (404 on refresh)
- Ensure server redirects all routes to `index.html`
- Check `_redirects` file for Netlify
- Verify nginx configuration for custom servers

#### Performance Issues
```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist

# Check for large dependencies
npm install -g webpack-bundle-analyzer
npx webpack-bundle-analyzer dist
```

### Health Checks

#### Basic Health Check Endpoint
```typescript
// src/pages/health.tsx
export const HealthCheck = () => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    environment: import.meta.env.MODE
  };

  return (
    <pre>{JSON.stringify(healthData, null, 2)}</pre>
  );
};
```

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Build completes successfully
- [ ] Environment variables configured
- [ ] Security headers configured
- [ ] Performance optimizations applied
- [ ] Error tracking configured

### Post-Deployment
- [ ] Application loads correctly
- [ ] All routes accessible
- [ ] API connections working
- [ ] Theme switching functional
- [ ] Mobile responsiveness verified
- [ ] Performance metrics acceptable
- [ ] Error tracking operational

### Rollback Plan
- [ ] Previous version tagged
- [ ] Database backup (if applicable)
- [ ] Rollback procedure documented
- [ ] Monitoring alerts configured

---

For additional deployment support, please refer to the platform-specific documentation or open an issue in the repository.