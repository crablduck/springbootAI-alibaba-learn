# Photo Manager with Spring AI

A modern photo management application powered by Spring AI, featuring local storage, drag-and-drop upload, and intelligent photo analysis.

## 🚀 Features

- **📸 Photo Management**: Upload, organize, and manage your photo collection
- **🤖 AI-Powered Analysis**: Automatic photo tagging and description using Spring AI
- **🔍 Smart Search**: Search photos by content, metadata, and AI-generated tags
- **📂 Album Organization**: Create and manage photo albums
- **🎨 Modern UI**: Clean, responsive interface with drag-and-drop support
- **🔒 Privacy First**: All data stored locally, no cloud uploads
- **⚡ High Performance**: Optimized for large photo collections

## 🛠️ Tech Stack

### Backend
- **Java 17** with Spring Boot 3.2.x
- **Spring AI** for intelligent photo analysis
- **SQLite** for local data storage
- **Spring Data JPA** for database operations
- **Springdoc OpenAPI** for API documentation

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for modern styling
- **React Query** for data fetching and caching
- **Zustand** for state management
- **React Router** for navigation

## 📋 Requirements

- Java 17+
- Node.js 18+
- npm or yarn
- OpenAI API key (for AI features)

## 🚀 Getting Started

### 1. Clone the Repository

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

### 4. Configure Environment

Create a `.env` file in the project root:

```env
# AI Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com

# Storage Configuration
FILE_STORAGE_PATH=./data/photos
FILE_TEMP_PATH=./data/temp

# Server Configuration
SERVER_PORT=8080
```

### 5. Run the Application

**Development Mode:**

```bash
# Terminal 1 - Backend
cd backend
./gradlew bootRun

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Production Mode:**

```bash
# Build frontend
cd frontend
npm run build

# Run backend
cd backend
java -jar build/libs/photo-manager-0.0.1.jar
```

### 6. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- API Documentation: http://localhost:8080/swagger-ui.html

## 📚 API Documentation

Once the backend is running, you can access:
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **OpenAPI Spec**: http://localhost:8080/v3/api-docs

## 🧪 Testing

### Backend Tests

```bash
cd backend
./gradlew test
./gradlew jacocoTestReport  # Generate coverage report
```

### Frontend Tests

```bash
cd frontend
npm test
npm run test:coverage
```

### E2E Tests

```bash
cd frontend
npm run test:e2e
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for AI analysis | Required |
| `OPENAI_BASE_URL` | OpenAI API base URL | `https://api.openai.com` |
| `FILE_STORAGE_PATH` | Photo storage directory | `./data/photos` |
| `FILE_TEMP_PATH` | Temporary files directory | `./data/temp` |
| `SERVER_PORT` | Backend server port | `8080` |

### Application Configuration

See `backend/src/main/resources/application.yml` for detailed configuration options.

## 📁 Project Structure

```
photo-manager/
├── backend/                    # Spring Boot backend
│   ├── src/
│   │   ├── main/java/com/photomanager/
│   │   │   ├── controller/      # REST controllers
│   │   │   ├── service/         # Business logic
│   │   │   ├── model/           # Data models
│   │   │   ├── repository/      # Data access
│   │   │   ├── config/          # Configuration
│   │   │   └── dto/             # Data transfer objects
│   │   └── main/resources/
│   └── build.gradle             # Build configuration
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   ├── hooks/              # Custom hooks
│   │   ├── store/              # State management
│   │   ├── types/              # TypeScript types
│   │   └── utils/              # Utility functions
│   └── package.json            # Dependencies and scripts
├── .specify/                   # Speckit specifications
├── docs/                       # Documentation
└── data/                       # Local data storage
    ├── photos/                 # Photo files
    └── database/               # SQLite database
```

## 🎯 Core Features

### Photo Upload
- Drag-and-drop support
- Batch upload
- Progress tracking
- File validation
- Duplicate detection

### AI Analysis
- Automatic photo tagging
- Content description generation
- Confidence scoring
- Batch processing

### Search & Filter
- Full-text search
- Tag-based filtering
- Date range filtering
- Advanced search operators

### Album Management
- Create and organize albums
- Drag-and-drop photo organization
- Album cover selection
- Nested album support

## 🔒 Security Features

- File type validation
- Size limits enforcement
- Path traversal prevention
- Local storage only
- No external data transmission

## 📈 Performance

- Lazy loading for photo grids
- Virtual scrolling for large collections
- Thumbnail generation and caching
- Optimized database queries
- Image compression

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## 🙏 Acknowledgments

- [Spring AI](https://spring.io/projects/spring-ai) for AI integration
- [React](https://react.dev/) for the modern UI framework
- [Spring Boot](https://spring.io/projects/spring-boot) for the backend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

---

**Mr.Krab** pqjrkwem@gmail.com 🦀

Happy photo managing! 📸