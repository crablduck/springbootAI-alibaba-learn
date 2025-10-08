# Photo Manager Quick Start Guide

## Prerequisites

- Java 17+
- Node.js 18+
- npm or yarn
- Git
- Modern web browser

## Project Setup

### 1. Clone and Setup Project

```bash
git clone <repository-url>
cd photo-manager
```

### 2. Backend Setup

```bash
cd backend
./gradlew build
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Configure AI Service

Create `application.yml` in `backend/src/main/resources/`:

```yaml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY:your-openai-api-key}
      base-url: ${OPENAI_BASE_URL:https://api.openai.com}

  datasource:
    url: jdbc:sqlite:data/photo-manager.db
    driver-class-name: org.sqlite.JDBC

  servlet:
    multipart:
      max-file-size: 50MB
      max-request-size: 50MB

server:
  port: 8080
```

## Running the Application

### Development Mode

1. Start Backend (Terminal 1):
```bash
cd backend
./gradlew bootRun
```

2. Start Frontend (Terminal 2):
```bash
cd frontend
npm run dev
```

3. Open Browser:
Navigate to `http://localhost:5173`

### Production Mode

1. Build Frontend:
```bash
cd frontend
npm run build
```

2. Build Backend:
```bash
cd backend
./gradlew build
```

3. Run:
```bash
cd backend
java -jar build/libs/photo-manager-0.0.1.jar
```

## Basic Usage

### 1. Import Photos
- Drag and drop photos onto the main interface
- Or click "Upload" button to select files
- Photos are automatically processed and metadata extracted

### 2. AI Analysis
- Click "Analyze Photo" button on individual photos
- Or use "Analyze All" in the album view
- AI will generate tags and descriptions

### 3. Search and Filter
- Use the search bar to find photos by filename or content
- Filter by date range using the date picker
- Click on tags to see related photos

### 4. Create Albums
- Click "New Album" to create a photo collection
- Drag photos into albums to organize them
- Set a cover photo for each album

## File Structure

```
photo-manager/
├── backend/           # Spring Boot application
├── frontend/          # React application
├── docs/             # Documentation
├── data/             # Local data storage
│   ├── photos/       # Photo files
│   └── database/     # SQLite database
└── .specify/         # Speckit specifications
```

## Environment Variables

Required environment variables:

```bash
# AI Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com

# Storage Configuration
PHOTO_STORAGE_PATH=./data/photos
DATABASE_URL=jdbc:sqlite:data/photo-manager.db

# Server Configuration
SERVER_PORT=8080
FRONTEND_URL=http://localhost:5173
```

## Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check Java 17+ is installed
   - Verify port 8080 is not in use
   - Check database file permissions

2. **Frontend won't start**
   - Check Node.js 18+ is installed
   - Run `npm install` to ensure dependencies
   - Verify port 5173 is not in use

3. **AI Analysis fails**
   - Verify OpenAI API key is valid
   - Check internet connection
   - Ensure API quota is available

4. **Photo upload fails**
   - Check file size (max 50MB)
   - Verify file format is supported
   - Ensure disk space is sufficient

### Logs

- Backend logs: `backend/logs/application.log`
- Frontend logs: Browser developer console
- Database logs: `data/logs/database.log`

## Development Tips

### Hot Reload
- Backend: Use `./gradlew bootRun` for hot reload
- Frontend: Vite provides hot reload by default

### Testing
```bash
# Backend tests
cd backend
./gradlew test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

### Code Quality
```bash
# Backend linting
cd backend
./gradlew checkstyle

# Frontend linting
cd frontend
npm run lint
```

## API Documentation

Once the backend is running, access:
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI spec: `http://localhost:8080/v3/api-docs`

## Support

For issues and questions:
1. Check this guide
2. Review GitHub issues
3. Create new issue with detailed description

Happy photo managing! 📸