# Spring AI 实战教程：从理论到医疗信息系统集成

> **实战导向**：基于真实医疗信息系统项目，深入讲解Spring AI框架的企业级应用

## 项目背景

本教程基于正在开发中的 **Spring AI HIS Demo** 项目，这是一个真实的医疗信息系统AI集成演示项目。项目使用Spring Boot 3.2.0 + Spring AI 1.0.0-M1，集成了通义千问模型，实现了医疗诊断建议、病历摘要生成、健康咨询等实用功能。

---

## 🎯 实战目标

通过本教程，你将掌握：

1. **Spring AI核心概念**：ChatClient、Prompt模板、模型配置
2. **企业级架构设计**：分层架构、异常处理、日志记录
3. **实际业务场景**：医疗诊断、病历处理、健康咨询
4. **生产环境准备**：监控配置、日志管理、错误处理

---

## 🏗️ 项目架构实战

### 技术栈

| 技术组件 | 版本 | 作用 |
|---------|------|------|
| Spring Boot | 3.2.0 | 应用框架 |
| Spring AI | 1.0.0-M1 | AI集成框架 |
| 通义千问 | qwen-turbo | 大语言模型 |
| Lombok | - | 代码简化 |
| Actuator | - | 应用监控 |

### 项目结构

```
spring-ai-his-demo/
├── src/main/java/com/etong/ai/his/
│   ├── controller/          # 控制器层
│   │   └── HisAiController.java
│   ├── service/            # 服务层
│   │   └── AiService.java
│   ├── model/              # 数据模型
│   │   ├── AiResponse.java
│   │   └── DiagnosisRequest.java
│   ├── config/             # 配置类
│   │   └── ChatConfig.java
│   └── HisAiApplication.java
├── src/main/resources/
│   ├── application.yml     # 应用配置
│   └── logs/               # 日志目录
└── pom.xml                 # Maven配置
```

---

## 💻 核心代码实现

### 1. Maven依赖配置

```xml
<!-- Spring AI Core -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-core</artifactId>
    <version>${spring-ai.version}</version>
</dependency>

<!-- Spring AI OpenAI (支持通义千问) -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
    <version>${spring-ai.version}</version>
</dependency>
```

**实战要点**：
- 使用Spring AI的OpenAI兼容层接入通义千问
- 配置Maven仓库获取Spring Milestone版本
- 集成Spring Boot生态组件

### 2. 应用配置

```yaml
spring:
  ai:
    openai:
      api-key: ${DASHSCOPE_API_KEY}
      base-url: https://dashscope.aliyuncs.com/compatible-mode
      chat:
        options:
          model: qwen-turbo
          temperature: 0.7
          max-tokens: 1000

# 监控配置
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
```

**实战要点**：
- 通义千问通过OpenAI兼容接口接入
- temperature=0.7平衡创造性和准确性
- 集成Prometheus监控

### 3. 控制器层实现

```java
@RestController
@RequestMapping("/api/ai")
@Slf4j
public class HisAiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/diagnosis")
    public ResponseEntity<AiResponse> askDiagnosis(@RequestBody DiagnosisRequest request) {
        log.info("收到诊断请求: {}", request.getSymptom());

        try {
            String result = aiService.askDiagnosis(request.getSymptom());
            AiResponse response = new AiResponse(result, true, "诊断成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("诊断请求处理失败", e);
            AiResponse errorResponse = new AiResponse(null, false, "诊断处理失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }
}
```

**实战要点**：
- RESTful API设计
- 统一异常处理
- 详细的日志记录
- 标准HTTP状态码

### 4. 服务层核心逻辑

```java
@Service
@Slf4j
public class AiService {

    @Autowired
    private ChatClient chatClient;

    public String askDiagnosis(String symptom) {
        log.info("开始处理诊断请求，症状: {}", symptom);

        try {
            // 构建诊断提示词
            String prompt = buildDiagnosisPrompt(symptom);
            log.debug("诊断提示词: {}", prompt);

            // 调用AI模型
            String response = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("诊断请求处理完成");
            return response;
        } catch (Exception e) {
            log.error("AI模型调用失败", e);
            throw new RuntimeException("AI诊断服务暂时不可用，请稍后重试", e);
        }
    }

    private String buildDiagnosisPrompt(String symptom) {
        return String.format("""
            你是一名经验丰富的医院问诊助手，请根据患者描述的症状给出专业的初步诊断建议。

            患者症状：%s

            请从以下几个方面进行分析：
            1. 可能的疾病或状况
            2. 建议的检查项目
            3. 临时缓解措施
            4. 何时需要立即就医

            请注意：
            - 这是初步建议，不能替代专业医生诊断
            - 如症状严重或持续，请及时就医
            - 回答要专业、清晰、易懂
            - 避免引起不必要的恐慌

            请用中文回答。
            """, symptom);
    }
}
```

**实战要点**：
- 专业的医疗提示词工程
- 完善的错误处理机制
- 详细的日志记录
- 责任声明和风险控制

---

## 🧪 实战测试

### 1. 启动应用

```bash
mvn spring-boot:run
```

### 2. 测试诊断接口

```bash
curl -X POST http://localhost:8080/api/ai/diagnosis \
  -H "Content-Type: application/json" \
  -d '{"symptom": "头痛伴发热，体温38.5度，已持续2天"}'
```

### 3. 测试病历摘要接口

```bash
curl -X POST http://localhost:8080/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"symptom": "患者张三，男，45岁。主诉：胸痛3小时。现病史：患者3小时前出现胸骨后压榨性疼痛，向左肩放射，伴有出汗、恶心。既往史：高血压5年，吸烟20年。查体：BP 160/100mmHg，心率92次/分，律齐。心电图：V1-V4导联ST段抬高。诊断：急性前壁心肌梗死。治疗：立即溶栓治疗，阿司匹林300mg嚼服，硝酸甘油舌下含服。"}'
```

---

## 📊 实战经验总结

### 1. 提示词工程最佳实践

**医疗场景特点**：
- 需要专业性和准确性
- 必须包含风险提示
- 语言要通俗易懂
- 结构化输出格式

**提示词设计原则**：
```java
// 好的提示词结构
String prompt = """
    角色：明确AI的专业身份
    任务：具体的分析要求
    输入：用户提供的信息
    输出：期望的格式和内容
    约束：重要的限制和提醒
    """;
```

### 2. 异常处理策略

**分层异常处理**：
- Controller层：HTTP状态码和用户友好提示
- Service层：业务异常和系统异常分离
- 外部调用：重试机制和降级策略

### 3. 日志记录规范

```java
// 日志级别使用
log.info("业务流程关键节点");     // 关键业务流程
log.debug("调试信息");          // 详细调试信息
log.error("异常情况", e);        // 错误信息
log.warn("警告信息");           // 潜在问题
```

### 4. 性能优化建议

**API调用优化**：
- 使用异步调用避免阻塞
- 实现结果缓存减少重复请求
- 限制token数量控制成本
- 监控响应时间和服务可用性

---

## 🚀 生产环境部署建议

### 1. 配置管理

```yaml
# 生产环境配置示例
spring:
  ai:
    openai:
      chat:
        options:
          temperature: 0.3  # 降低随机性，提高一致性
          max-tokens: 800  # 控制输出长度
          timeout: 30s     # 设置超时时间

# 监控和告警
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  metrics:
    export:
      prometheus:
        enabled: true
```

### 2. 安全考虑

- API Key加密存储
- 请求频率限制
- 敏感信息过滤
- 审计日志记录

### 3. 监控指标

- API响应时间
- 错误率统计
- Token使用量
- 服务可用性

---

## 🎯 实战练习

### 练习1：扩展诊断功能

在`AiService`中添加新的方法：

```java
public String specializedDiagnosis(String symptom, String department) {
    // 根据不同科室调整诊断策略
    // 内科、外科、儿科等不同科室的侧重点
}
```

### 练习2：实现对话记忆

添加多轮对话功能：

```java
public String conversationDiagnosis(String sessionId, String newSymptom) {
    // 基于sessionId获取历史对话
    // 结合历史记录进行诊断
}
```

### 练习3：添加RAG功能

集成医疗知识库：

```java
public String ragDiagnosis(String symptom) {
    // 从医疗知识库检索相关信息
    // 结合检索结果进行诊断
}
```

---

## 📈 项目扩展方向

1. **多模态支持**：集成医疗影像分析
2. **知识图谱**：构建医疗知识图谱
3. **个性化推荐**：基于患者历史记录的个性化建议
4. **多语言支持**：国际化医疗咨询
5. **实时监控**：患者健康状况实时监测

---

## 💡 总结

本教程通过实际的Spring AI HIS项目，展示了如何将Spring AI框架应用于真实的医疗信息系统。关键要点：

1. **架构设计**：清晰的分层架构便于维护和扩展
2. **提示词工程**：针对医疗场景的专业提示词设计
3. **异常处理**：完善的错误处理和日志记录
4. **生产就绪**：监控、配置、安全等生产环境考虑

通过这个实战项目，我们不仅学习了Spring AI的技术细节，更重要的是理解了如何在实际业务场景中应用AI技术，构建真正有价值的企业级应用。

**Mr.Krab pqjrkwem@gmail.com 🦀**