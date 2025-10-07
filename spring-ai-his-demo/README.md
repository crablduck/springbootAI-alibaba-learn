# Spring AI Alibaba HIS Demo

医疗信息系统AI集成演示项目

## 项目简介

这是一个基于 Spring AI Alibaba 框架的医疗信息系统集成演示项目。该项目展示了如何在医院信息系统（HIS）中集成AI模型，实现智能问答、辅助诊疗、数据提取等功能。

## 主要功能

- 🏥 **智能诊断建议** - 根据患者症状提供初步诊断建议
- 📋 **病历摘要生成** - 自动生成结构化病历摘要
- 🤖 **健康咨询助手** - 通用健康问题回答
- 🔧 **模板管理** - 基于YAML的Prompt模板配置
- 📊 **监控指标** - 集成Spring Boot Actuator

## 技术栈

- **Spring Boot 3.2.0** - 应用框架
- **Spring AI Alibaba 1.0.0** - AI集成框架
- **通义千问模型** - 底层AI模型
- **Maven** - 项目构建工具
- **Lombok** - 简化Java代码

## 快速开始

### 1. 环境要求

- Java 17+
- Maven 3.6+
- 通义千问API密钥

### 2. 获取API密钥

1. 访问 [阿里云灵积模型平台](https://dashscope.aliyun.com/)
2. 注册并获取API密钥
3. 设置环境变量：
   ```bash
   export DASHSCOPE_API_KEY=your-api-key-here
   ```

### 3. 构建和运行

```bash
# 克隆项目
git clone <repository-url>
cd spring-ai-his-demo

# 构建项目
mvn clean package

# 运行项目
mvn spring-boot:run
```

### 4. 验证运行

项目启动后，可以通过以下API进行测试：

```bash
# 健康检查
curl http://localhost:8080/api/ai/health

# 诊断建议
curl -X POST http://localhost:8080/api/ai/diagnosis \
  -H "Content-Type: application/json" \
  -d '{"symptom": "头痛伴发热"}'

# 病历摘要
curl -X POST http://localhost:8080/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"symptom": "患者主诉头痛3天，伴有发热38.5度，有轻微咳嗽"}'
```

## 项目结构

```
spring-ai-his-demo/
├── src/
│   ├── main/java/com/etong/ai/his/
│   │   ├── controller/          # 控制器层
│   │   ├── service/            # 服务层
│   │   ├── model/              # 数据模型
│   │   └── HisAiApplication.java # 主类
│   └── resources/
│       ├── application.yml     # 配置文件
│       └── prompts/            # Prompt模板
├── pom.xml                     # Maven配置
└── README.md                  # 项目文档
```

## API接口文档

### 诊断建议接口

**POST** `/api/ai/diagnosis`

请求体：
```json
{
  "symptom": "头痛伴发热",
  "patientId": "P001",
  "age": "35",
  "gender": "男",
  "medicalHistory": "既往健康"
}
```

响应：
```json
{
  "result": "详细诊断建议...",
  "success": true,
  "message": "诊断成功",
  "timestamp": 1640995200000
}
```

### 病历摘要接口

**POST** `/api/ai/summarize`

请求体：
```json
{
  "symptom": "病历内容文本"
}
```

响应格式同上。

### 健康检查接口

**GET** `/api/ai/health`

返回系统运行状态。

## 配置说明

### 主要配置项

在 `application.yml` 中可以配置：

- `spring.ai.model.provider`: AI模型提供商
- `spring.ai.model.endpoint`: 模型API端点
- `spring.ai.model.api-key`: API密钥（通过环境变量设置）
- `spring.ai.model.temperature`: 生成温度（0.0-1.0）
- `spring.ai.model.max-tokens`: 最大生成token数

### 日志配置

项目配置了详细的日志输出，可以通过调整 `logging.level` 来控制日志级别：

```yaml
logging:
  level:
    com.etong.ai.his: DEBUG
    org.springframework.ai: DEBUG
    com.alibaba.cloud.ai: DEBUG
```

## 扩展功能

### 1. 添加新的AI功能

1. 在 `AiService` 中添加新的业务方法
2. 在 `HisAiController` 中添加对应的API接口
3. 创建对应的Prompt模板

### 2. 集成其他AI模型

修改配置文件中的模型相关配置：

```yaml
spring:
  ai:
    model:
      provider: openai  # 或其他模型
      model: gpt-3.5-turbo
```

### 3. 添加数据持久化

1. 添加Spring Data JPA依赖
2. 创建实体类和Repository
3. 集成数据库相关功能

## 监控和运维

### Actuator端点

项目集成了Spring Boot Actuator，提供以下监控端点：

- `/actuator/health` - 健康检查
- `/actuator/info` - 应用信息
- `/actuator/metrics` - 监控指标
- `/actuator/prometheus` - Prometheus格式指标

### 日志文件

日志文件输出到 `logs/spring-ai-his-demo.log`

## 注意事项

1. **API密钥安全**：请妥善保管API密钥，不要在代码中硬编码
2. **生产环境配置**：生产环境请调整日志级别和监控配置
3. **错误处理**：项目已集成基本的错误处理，可根据需要扩展
4. **性能优化**：高并发场景请考虑添加缓存和限流机制

## 许可证

本项目仅供学习和演示使用。

## 贡献

欢迎提交Issue和Pull Request来改进本项目。

## 联系方式

如有问题，请通过以下方式联系：

- 项目Issues: [GitHub Issues](链接)
- 邮箱: your-email@example.com

---

**Mr.Krab pqjrkwem@gmail.com 🦀**