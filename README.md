# 🚀 Professional Web Scraping API - Node.js Edition

## 📋 Overview

A modern, high-performance RESTful API for web scraping operations built with Node.js, Express, and advanced scraping technologies including Puppeteer and Cheerio. This API provides comprehensive web scraping capabilities with enterprise-grade user management, caching, and authentication systems.

## ✨ Key Features

### 🔧 Core Functionality

- **Text Extraction**: Extract text content from any webpage using CSS selectors
- **Link Extraction**: Extract all links from webpages with filtering capabilities
- **Table Scraping**: Extract structured data from HTML tables
- **Screenshot Capture**: Take full-page or viewport screenshots using Puppeteer
- **JavaScript Execution**: Execute custom JavaScript on pages for dynamic content
- **Custom Selectors**: Use any CSS selector for precise data extraction

### 👥 User Management

- **Bulk User Creation**: Create thousands of users at once with auto-generated credentials
- **User Authentication**: Secure Basic Authentication with bcrypt hashing
- **User Statistics**: Track usage and request counts per user
- **Admin Panel**: Administrative endpoints for comprehensive user management
- **Password Management**: Reset passwords and update user plans

### 🛡️ Security & Performance

- **Rate Limiting**: Express-rate-limit with configurable windows
- **Response Caching**: Node-cache for improved performance
- **Request Validation**: Joi schema validation
- **Error Handling**: Comprehensive error handling with Winston logging
- **CORS Support**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet.js for security headers

## 🚀 Quick Start

### Prerequisites

- Node.js 16.0.0 or later
- npm 8.0.0 or later
- Chrome/Chromium (for Puppeteer screenshots)

### Installation

1. **Clone and Setup**

```bash
cd WebScrapping_Node
npm install
```

1. **Environment Configuration**

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
ADMIN_USERNAME=admin
ADMIN_PASSWORD=secure_admin_password
LOG_LEVEL=info
```

1. **Run the API**

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### 🔐 Authentication

All endpoints require Basic Authentication. There are two types of users:

1. **Regular Users**: Can access scraping endpoints
2. **Admin Users**: Can manage users and access all endpoints

### 🌐 Base URL

```text
http://localhost:3000/api/v1
```

### 📖 Interactive Documentation

Visit `http://localhost:3000/` for Swagger UI documentation

## 🛠️ API Endpoints

### Web Scraping Operations

#### Extract Text Content

```http
POST /api/v1/scrape/text
Content-Type: application/json
Authorization: Basic <base64-credentials>

{
    "url": "https://example.com",
    "selector": "h1, p"
}
```

**Response:**

```json
{
    "url": "https://example.com",
    "selector": "h1, p",
    "result": ["Page Title", "Paragraph content..."]
}
```

#### Extract Links

```http
POST /api/v1/scrape/links
Content-Type: application/json
Authorization: Basic <base64-credentials>

{
    "url": "https://example.com",
    "selector": "a"
}
```

**Response:**

```json
{
    "url": "https://example.com",
    "selector": "a",
    "result": [
        {
            "text": "Link Text",
            "href": "https://example.com/page"
        }
    ]
}
```

#### Extract Table Data

```http
POST /api/v1/scrape/table
Content-Type: application/json
Authorization: Basic <base64-credentials>

{
    "url": "https://example.com/table-page",
    "table_selector": "table.data-table"
}
```

**Response:**

```json
{
    "url": "https://example.com/table-page",
    "table_selector": "table.data-table",
    "result": [
        {
            "Column1": "Value1",
            "Column2": "Value2"
        }
    ]
}
```

#### Take Screenshot

```http
POST /api/v1/scrape/screenshot
Content-Type: application/json
Authorization: Basic <base64-credentials>

{
    "url": "https://example.com",
    "width": 1920,
    "height": 1080,
    "fullPage": false
}
```

**Response:**

```json
{
    "url": "https://example.com",
    "screenshot": "base64-encoded-image-data"
}
```

### User Management (Admin Only)

#### Create Single User

```http
POST /api/v1/users/create
Content-Type: application/json
Authorization: Basic <admin-credentials>

{
    "username": "newuser",
    "password": "securepassword",
    "plan": "premium"
}
```

#### Bulk Create Users

```http
POST /api/v1/users/bulk-create
Content-Type: application/json
Authorization: Basic <admin-credentials>

{
    "count": 100,
    "prefix": "client",
    "plan": "basic"
}
```

**Response:**

```json
{
    "message": "Created 100 users successfully",
    "total_created": 100,
    "users": [
        {
            "username": "client0001",
            "password": "auto-generated-password",
            "plan": "basic"
        }
    ]
}
```

#### List All Users

```http
GET /api/v1/users/list
Authorization: Basic <admin-credentials>
```

#### Get User Details

```http
GET /api/v1/users/{username}
Authorization: Basic <admin-credentials>
```

#### Delete User

```http
DELETE /api/v1/users/{username}
Authorization: Basic <admin-credentials>
```

## 📊 Rate Limits

- **General endpoints**: 100 requests per 15 minutes per IP
- **Scraping endpoints**: 10 requests per minute per IP
- **Admin endpoints**: No additional limits
- **Customizable**: Modify rate limits in `app.js`

## 🎯 Usage Examples

### Node.js Client Example

```javascript
const axios = require('axios');

const apiUrl = 'http://localhost:3000/api/v1';
const auth = {
    username: 'your_username',
    password: 'your_password'
};

// Extract text content
async function scrapeText() {
    try {
        const response = await axios.post(`${apiUrl}/scrape/text`, {
            url: 'https://news.ycombinator.com',
            selector: '.storylink'
        }, { auth });
        
        console.log(`Extracted ${response.data.result.length} elements`);
        return response.data;
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}

// Take screenshot
async function takeScreenshot() {
    try {
        const response = await axios.post(`${apiUrl}/scrape/screenshot`, {
            url: 'https://example.com',
            width: 1920,
            height: 1080,
            fullPage: true
        }, { auth });
        
        // Save screenshot
        const fs = require('fs');
        const buffer = Buffer.from(response.data.screenshot, 'base64');
        fs.writeFileSync('screenshot.png', buffer);
        
        console.log('Screenshot saved!');
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
}
```

### Python Client Example

```python
import requests
import base64
from requests.auth import HTTPBasicAuth

api_url = "http://localhost:3000/api/v1"
auth = HTTPBasicAuth('username', 'password')

# Extract links
response = requests.post(
    f"{api_url}/scrape/links",
    json={
        "url": "https://example.com",
        "selector": "a[href*='product']"
    },
    auth=auth
)

if response.status_code == 200:
    data = response.json()
    print(f"Found {len(data['result'])} product links")
else:
    print(f"Error: {response.json()}")
```

### cURL Example

```bash
# Create bulk users
curl -X POST "http://localhost:3000/api/v1/users/bulk-create" \
  -H "Content-Type: application/json" \
  -u "admin:admin123" \
  -d '{
    "count": 50,
    "prefix": "api_user",
    "plan": "basic"
  }'

# Scrape table data
curl -X POST "http://localhost:3000/api/v1/scrape/table" \
  -H "Content-Type: application/json" \
  -u "username:password" \
  -d '{
    "url": "https://example.com/data-table",
    "table_selector": "table.results"
  }'
```

## 💰 Pricing & Plans

### Basic Plan

- 1,000 requests per month
- Text and link extraction
- Standard rate limits
- Email support
- **$24/month**

### Premium Plan

- 10,000 requests per month
- All scraping features including screenshots
- Higher rate limits
- Priority support
- Custom selectors
- **$89/month**

### Enterprise Plan

- Unlimited requests
- Custom rate limits
- Dedicated support
- SLA guarantee
- White-label options
- On-premise deployment
- **Contact for pricing**

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `ADMIN_USERNAME` | Admin username | `admin` |
| `ADMIN_PASSWORD` | Admin password | `admin123` |
| `LOG_LEVEL` | Logging level | `info` |

### Rate Limiting Configuration

Edit `app.js` to customize rate limits:

```javascript
const scrapeLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // Increase to 20 requests per minute
  message: {
    error: 'Too many scraping requests, please try again later.'
  }
});
```

### Caching Configuration

Modify cache settings in `services/scrapingService.js`:

```javascript
// Cache for 10 minutes instead of 5
const cache = new NodeCache({ stdTTL: 600 });
```

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

# Install Chrome dependencies
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Tell Puppeteer to skip installing Chrome
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

CMD ["npm", "start"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  webscraping-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - ADMIN_USERNAME=admin
      - ADMIN_PASSWORD=secure_password
    volumes:
      - ./logs:/app/logs
      - ./data:/app/data
    restart: unless-stopped
    
  # Optional: Add Redis for advanced caching
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
```

### Build and Run

```bash
docker build -t webscraping-api-node .
docker run -p 3000:3000 webscraping-api-node
```

## 📈 Performance Features

### Asynchronous Processing

- **Promise-based**: All operations use async/await
- **Concurrent Requests**: Handle multiple requests simultaneously
- **Background Tasks**: User stats updates don't block requests
- **Connection Pooling**: HTTP agent connection reuse

### Memory Management

- **Garbage Collection**: Automatic memory cleanup
- **Buffer Management**: Efficient buffer handling for screenshots
- **Cache Expiration**: Automatic cache cleanup
- **Browser Management**: Puppeteer browser instance reuse

### Monitoring & Analytics

```javascript
// Built-in request tracking
app.use((req, res, next) => {
  req.startTime = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    logger.info(`${req.method} ${req.url} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});
```

## 🔒 Security Features

- **Input Validation**: Joi schema validation for all inputs
- **SQL Injection Prevention**: No direct database queries
- **XSS Protection**: Helmet.js security headers
- **Rate Limiting**: Multiple layers of rate limiting
- **Authentication**: Secure bcrypt password hashing
- **Error Sanitization**: No sensitive data in error responses
- **CORS Configuration**: Configurable origin restrictions

## 🚨 Error Handling

Comprehensive error handling with structured responses:

```javascript
// Example error response
{
    "error": "Validation error",
    "details": [
        "url must be a valid URI",
        "selector must be a string"
    ]
}
```

Common status codes:

- `200`: Success
- `400`: Bad Request with validation details
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (admin access required)
- `404`: Not Found
- `408`: Request Timeout
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

## 📊 Monitoring & Logging

### Winston Logging

- **File Logging**: Separate error and combined logs
- **Console Logging**: Development-friendly console output
- **Log Rotation**: Automatic log file rotation
- **Structured Logging**: JSON format for easy parsing

### Health Monitoring

```http
GET /health
```

Response:

```json
{
    "status": "healthy",
    "version": "1.0.0",
    "timestamp": "2025-01-01T12:00:00.000Z"
}
```

### Performance Monitoring

```bash
# Enable detailed logging
LOG_LEVEL=debug npm start

# Monitor with PM2
npm install -g pm2
pm2 start app.js --name webscraping-api
pm2 monitor
```

## 🚀 Deployment Options

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start ecosystem.config.js

# Monitor
pm2 monitor
pm2 logs webscraping-api
```

### ecosystem.config.js

```javascript
module.exports = {
  apps: [{
    name: 'webscraping-api',
    script: 'app.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log'
  }]
};
```

### Cloud Deployment

#### Heroku

```bash
# Add Heroku buildpack for Puppeteer
heroku buildpacks:add jontewks/puppeteer

# Deploy
git push heroku main
```

#### AWS EC2

```bash
# Install Node.js and Chrome
sudo yum install -y nodejs npm
sudo yum install -y chromium

# Run with PM2
pm2 start app.js
pm2 startup
pm2 save
```

#### Google Cloud Run

```yaml
# cloudbuild.yaml
steps:
- name: 'gcr.io/cloud-builders/docker'
  args: ['build', '-t', 'gcr.io/$PROJECT_ID/webscraping-api', '.']
- name: 'gcr.io/cloud-builders/docker'
  args: ['push', 'gcr.io/$PROJECT_ID/webscraping-api']
- name: 'gcr.io/cloud-builders/gcloud'
  args: ['run', 'deploy', 'webscraping-api', '--image', 'gcr.io/$PROJECT_ID/webscraping-api', '--platform', 'managed']
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Example Test

```javascript
const request = require('supertest');
const app = require('../app');

describe('Scraping API', () => {
  test('POST /api/v1/scrape/text', async () => {
    const response = await request(app)
      .post('/api/v1/scrape/text')
      .auth('testuser', 'testpass')
      .send({
        url: 'https://example.com',
        selector: 'h1'
      });
      
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('result');
  });
});
```

## 📦 Dependencies

### Core Dependencies

- **express**: Web framework
- **cheerio**: Server-side jQuery implementation
- **puppeteer**: Headless Chrome automation
- **axios**: HTTP client
- **joi**: Schema validation
- **bcryptjs**: Password hashing

### Development Dependencies

- **nodemon**: Development auto-reload
- **jest**: Testing framework
- **eslint**: Code linting
- **supertest**: HTTP testing

## 📞 Support & Documentation

- **Swagger UI**: Available at root URL when running
- **GitHub Repository**: Source code and issues
- **Email Support**: <support@webscraping-api.com>
- **Documentation**: Comprehensive API documentation
- **Community**: Discord server for real-time support

## 📄 License

This API is commercial software. Contact us for licensing terms and pricing.

## 🔄 Changelog

### Version 1.0.0

- Initial release with full web scraping functionality
- User management system with bulk creation
- Screenshot capture with Puppeteer
- Rate limiting and caching
- Comprehensive error handling and logging
- Swagger API documentation
- Docker containerization support
- Advanced security features

---

*Built with ❤️ using Node.js, Express, Puppeteer, Cheerio, and enterprise-grade JavaScript libraries for maximum performance and reliability.*

## 📊 Management Dashboard

Access the comprehensive management dashboard:
- **Frontend URL**: `http://localhost:3000`
- **API Documentation**: `http://localhost:3000/api-docs`

### Dashboard Features

- **2FA Authentication**: Secure two-factor authentication for admin access
- **Domain Validation**: Only @zoneapi.com.br emails allowed
- **Subscription Management**: Tiered pricing with automated billing
- **Payment Integration**: Full MercadoPago integration
- **Real-time Analytics**: Charts, metrics, and revenue tracking
- **Automated Blocking**: Auto-block overdue accounts after 5 days
