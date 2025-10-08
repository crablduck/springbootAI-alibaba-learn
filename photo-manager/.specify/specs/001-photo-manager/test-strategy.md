# Testing Strategy: Photo Manager with Spring AI

**Version**: 1.0 | **Date**: 2025-01-08 | **Author**: Photo Manager Team

## 📋 Overview

This document outlines the comprehensive testing strategy for the Photo Manager application, ensuring high-quality software delivery through systematic testing at all levels.

## 🎯 Testing Goals

### Primary Goals
- **Quality Assurance**: Ensure the application meets all functional and non-functional requirements
- **Bug Prevention**: Identify and fix defects early in the development cycle
- **Performance Validation**: Verify the application performs well under various load conditions
- **Security Verification**: Ensure data security and user privacy protection
- **AI Integration Quality**: Validate Spring AI integration accuracy and reliability

### Success Metrics
- **Code Coverage**: Minimum 80% for critical paths
- **Test Execution**: All tests must pass before release
- **Performance Targets**: <3s loading for 1000 photos, <500ms search response
- **AI Accuracy**: >85% accuracy in photo content analysis
- **Bug Density**: <0.5 bugs per 1000 lines of code

## 🧪 Testing Types

### 1. Unit Testing
**Purpose**: Test individual components in isolation
**Coverage Target**: 80% minimum for business logic

#### Backend Unit Tests
```java
// Example: PhotoService Test
@ExtendWith(MockitoExtension.class)
class PhotoServiceTest {

    @Mock
    private PhotoRepository photoRepository;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private AiAnalysisService aiAnalysisService;

    @InjectMocks
    private PhotoService photoService;

    @Test
    void shouldUploadPhotoSuccessfully() {
        // Given
        MockMultipartFile file = new MockMultipartFile(
            "test.jpg", "test.jpg", "image/jpeg", "test data".getBytes());

        // When
        PhotoDTO result = photoService.uploadPhoto(file, null);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getFileName()).isEqualTo("test.jpg");
        verify(fileStorageService).savePhotoFile(file);
    }

    @Test
    void shouldThrowExceptionWhenFileIsInvalid() {
        // Given
        MockMultipartFile file = new MockMultipartFile(
            "test.txt", "test.txt", "text/plain", "test data".getBytes());

        // When & Then
        assertThatThrownBy(() -> photoService.uploadPhoto(file, null))
            .isInstanceOf(InvalidFileException.class);
    }
}
```

#### Frontend Unit Tests
```typescript
// Example: PhotoUploadComponent Test
describe('PhotoUploadComponent', () => {
  let component: PhotoUploadComponent;
  let fixture: ComponentFixture<PhotoUploadComponent>;
  let photoService: jasmine.SpyObj<PhotoService>;

  beforeEach(async () => {
    const photoServiceSpy = jasmine.createSpyObj('PhotoService', ['uploadPhoto']);

    await TestBed.configureTestingModule({
      declarations: [PhotoUploadComponent],
      providers: [
        { provide: PhotoService, useValue: photoServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PhotoUploadComponent);
    component = fixture.componentInstance;
    photoService = TestBed.inject(PhotoService) as jasmine.SpyObj<PhotoService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should upload photo when file is selected', () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const event = { target: { files: [file] } } as any;

    component.onFileSelected(event);

    expect(photoService.uploadPhoto).toHaveBeenCalledWith(file);
  });
});
```

### 2. Integration Testing
**Purpose**: Test interactions between components and services

#### Backend Integration Tests
```java
@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Transactional
class PhotoControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PhotoRepository photoRepository;

    @Test
    void shouldUploadPhotoThroughApi() throws Exception {
        // Given
        MockMultipartFile file = new MockMultipartFile(
            "file", "test.jpg", "image/jpeg", "test data".getBytes());

        // When
        mockMvc.perform(multipart("/api/photos")
                .file(file)
                .contentType(MediaType.MULTIPART_FORM_DATA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.fileName").value("test.jpg"));
    }

    @Test
    void shouldSearchPhotosByTag() throws Exception {
        // Given
        Photo photo = createTestPhoto();
        photoRepository.save(photo);

        // When
        mockMvc.perform(get("/api/photos/search")
                .param("query", "test")
                .param("tag", "nature"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
    }
}
```

#### Frontend Integration Tests
```typescript
// Example: API Service Integration Test
describe('PhotoService Integration', () => {
  let photoService: PhotoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PhotoService]
    });

    photoService = TestBed.inject(PhotoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch photos from API', () => {
    const mockPhotos: Photo[] = [
      { id: 1, fileName: 'test.jpg', filePath: '/path/to/test.jpg' }
    ];

    photoService.getPhotos().subscribe(photos => {
      expect(photos).toEqual(mockPhotos);
    });

    const req = httpMock.expectOne('/api/photos');
    expect(req.request.method).toBe('GET');
    req.flush(mockPhotos);
  });
});
```

### 3. End-to-End (E2E) Testing
**Purpose**: Test complete user workflows from start to finish

#### Cypress E2E Tests
```typescript
// cypress/e2e/photo-workflow.cy.ts
describe('Photo Management Workflow', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173');
  });

  it('should upload and display photo', () => {
    // Upload photo
    cy.get('[data-testid="upload-button"]').click();
    cy.get('input[type="file"]').attachFile('test.jpg');

    // Verify photo is displayed
    cy.get('[data-testid="photo-grid"]').should('be.visible');
    cy.get('[data-testid="photo-item"]').should('have.length', 1);
  });

  it('should search photos by filename', () => {
    // Upload multiple photos
    cy.uploadPhoto('nature.jpg');
    cy.uploadPhoto('city.jpg');

    // Search for specific photo
    cy.get('[data-testid="search-input"]').type('nature');
    cy.get('[data-testid="photo-item"]').should('have.length', 1);
    cy.get('[data-testid="photo-item"]').contains('nature.jpg');
  });

  it('should analyze photo with AI', () => {
    cy.uploadPhoto('test.jpg');

    // Click analyze button
    cy.get('[data-testid="analyze-button"]').click();

    // Wait for analysis to complete
    cy.get('[data-testid="ai-tags"]').should('be.visible');
    cy.get('[data-testid="ai-description"]').should('not.be.empty');
  });
});
```

### 4. Performance Testing
**Purpose**: Ensure application meets performance requirements

#### Load Testing Script
```javascript
// k6/performance-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 10 },  // Ramp up
    { duration: '1m', target: 10 },   // Stable
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests < 500ms
    http_req_failed: ['rate<0.01'],   // <1% error rate
  },
};

export default function () {
  // Test photo upload
  let file = open('test.jpg', 'b');
  let params = {
    headers: { 'Content-Type': 'multipart/form-data' },
  };

  let res = http.post('http://localhost:8080/api/photos', file, params);

  check(res, {
    'status was 201': (r) => r.status == 201,
    'upload time < 3s': (r) => r.timings.duration < 3000,
  });

  sleep(1);
}
```

### 5. Security Testing
**Purpose**: Verify security measures are working correctly

#### Security Test Cases
```java
@SpringBootTest
class SecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldBlockInvalidFileType() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
            "file", "malicious.exe", "application/exe", "malicious".getBytes());

        mockMvc.perform(multipart("/api/photos")
                .file(file))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldValidateFileSize() throws Exception {
        // Create large file (>50MB)
        byte[] largeData = new byte[60 * 1024 * 1024];
        MockMultipartFile file = new MockMultipartFile(
            "file", "large.jpg", "image/jpeg", largeData);

        mockMvc.perform(multipart("/api/photos")
                .file(file))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldPreventPathTraversalAttack() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
            "file", "../../../etc/passwd", "image/jpeg", "test".getBytes());

        mockMvc.perform(multipart("/api/photos")
                .file(file))
                .andExpect(status().isBadRequest());
    }
}
```

### 6. AI Integration Testing
**Purpose**: Validate Spring AI integration quality

#### AI Service Tests
```java
@ExtendWith(MockitoExtension.class)
class AiAnalysisServiceTest {

    @Mock
    private ImageClient imageClient;

    @InjectMocks
    private AiAnalysisService aiAnalysisService;

    @Test
    void shouldAnalyzePhotoAndReturnTags() {
        // Given
        ImageAnalysisRequest request = new ImageAnalysisRequest("test-image-data");
        ImageAnalysisResponse mockResponse = new ImageAnalysisResponse(
            List.of("nature", "landscape", "mountain"),
            "Beautiful mountain landscape",
            0.92
        );

        when(imageClient.analyze(any(ImageAnalysisRequest.class)))
            .thenReturn(mockResponse);

        // When
        AiAnalysisResult result = aiAnalysisService.analyzePhoto(request);

        // Then
        assertThat(result.getTags()).contains("nature", "landscape", "mountain");
        assertThat(result.getDescription()).contains("mountain");
        assertThat(result.getConfidence()).isGreaterThan(0.8);
    }

    @Test
    void shouldHandleAiServiceTimeout() {
        // Given
        ImageAnalysisRequest request = new ImageAnalysisRequest("test-image-data");
        when(imageClient.analyze(any(ImageAnalysisRequest.class)))
            .thenThrow(new ServiceUnavailableException("AI service timeout"));

        // When & Then
        assertThatThrownBy(() -> aiAnalysisService.analyzePhoto(request))
            .isInstanceOf(AiServiceException.class)
            .hasMessageContaining("timeout");
    }
}
```

## 📊 Test Environment Setup

### Test Data Management
```sql
-- src/test/resources/data.sql
-- Test data setup
INSERT INTO albums (name, description, created_at, updated_at) VALUES
('Test Album', 'Test album for testing', NOW(), NOW()),
('Nature Photos', 'Collection of nature photos', NOW(), NOW());

INSERT INTO tags (name, ai_generated, confidence_score, created_at) VALUES
('nature', true, 0.95, NOW()),
('landscape', true, 0.88, NOW()),
('test', false, 1.0, NOW());
```

### Test Configuration
```yaml
# application-test.yml
spring:
  datasource:
    url: jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1
    driver-class-name: org.h2.Driver
    username: sa
    password: password

  h2:
    console:
      enabled: true

  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true

  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

ai:
  mock-mode: true
  response-timeout: 5000ms

logging:
  level:
    com.photomanager: DEBUG
    org.springframework.web: DEBUG
```

## 🚀 Test Execution Strategy

### CI/CD Pipeline Integration
```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:13
        env:
          POSTGRES_PASSWORD: test
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5

    steps:
    - uses: actions/checkout@v3

    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'

    - name: Run backend tests
      run: |
        cd backend
        ./gradlew test
        ./gradlew jacocoTestReport

    - name: Set up Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: frontend/package-lock.json

    - name: Install frontend dependencies
      run: |
        cd frontend
        npm ci

    - name: Run frontend tests
      run: |
        cd frontend
        npm test

    - name: Run E2E tests
      run: |
        cd frontend
        npm run test:e2e

    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
```

### Test Execution Commands
```bash
# Backend tests
cd backend
./gradlew test                    # Run all tests
./gradlew test --tests *PhotoServiceTest  # Run specific test class
./gradlew jacocoTestReport       # Generate coverage report

# Frontend tests
cd frontend
npm test                         # Run unit tests
npm run test:coverage            # Run tests with coverage
npm run test:e2e                  # Run E2E tests

# Performance tests
k6 run k6/performance-test.js     # Run load testing

# Security tests
npm audit                         # Check for vulnerabilities
owasp-dependency-check --project backend  # Check dependencies
```

## 📈 Test Reporting and Metrics

### Coverage Reports
```javascript
// jest.config.js
module.exports = {
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/test-setup.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

### Test Dashboard
Create a test dashboard that displays:
- Test execution results
- Coverage metrics
- Performance benchmarks
- AI integration accuracy
- Bug trends over time

## 🐛 Defect Management

### Bug Reporting Template
```markdown
## Bug Report
**Environment**: [OS, Browser, Version]
**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior**: [What should happen]
**Actual Behavior**: [What actually happened]
**Screenshots**: [If applicable]
**Logs**: [Error logs or stack traces]

**Priority**: [Critical/High/Medium/Low]
**Assignee**: [Developer name]
```

### Bug Triage Process
1. **Critical**: Block development, fix immediately
2. **High**: Fix within 24 hours
3. **Medium**: Fix within 3-5 days
4. **Low**: Fix in next sprint

## 🔧 Test Maintenance

### Test Data Management
- Regularly clean up test data
- Use factories for test object creation
- Implement data seeding strategies
- Mock external dependencies

### Test Refactoring
- Remove flaky tests
- Update tests when APIs change
- Consolidate duplicate test code
- Improve test readability and maintainability

## 📋 Test Checklist

### Pre-Release Checklist
- [ ] All unit tests passing
- [ ] All integration tests passing
- [ ] All E2E tests passing
- [ ] Code coverage > 80%
- [ ] Performance tests meet requirements
- [ ] Security tests passing
- [ ] AI integration tests passing
- [ ] Accessibility tests passing
- [ ] Documentation updated

### Continuous Testing
- [ ] Tests run on every commit
- [ ] Coverage reports generated
- [ ] Performance tests run weekly
- [ ] Security scans run monthly
- [ ] AI accuracy validated monthly

This comprehensive testing strategy ensures that the Photo Manager application meets all quality requirements and provides a reliable, performant, and secure user experience.