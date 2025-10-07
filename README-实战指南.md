# Spring AI 实战项目指南

## 🎯 项目概述

这是一个基于Spring AI框架的**医疗信息系统AI集成实战项目**，集成了通义千问大语言模型，实现了医疗诊断建议、病历摘要生成、健康咨询等功能。

## 🚀 快速开始

### 1. 环境准备

- **Java 17+**
- **Maven 3.6+**
- **通义千问API Key**（从阿里云获取）

### 2. 获取API Key

1. 访问 [阿里云DashScope控制台](https://dashscope.aliyuncs.com/)
2. 创建API Key
3. 设置环境变量：
   ```bash
   export DASHSCOPE_API_KEY=your_api_key_here
   ```

### 3. 运行项目

```bash
# 进入项目目录
cd spring-ai-his-demo

# 编译运行
mvn spring-boot:run
```

项目将在 `http://localhost:8080` 启动。

## 🧪 API测试

### 健康检查
```bash
curl http://localhost:8080/api/ai/health
```

### 诊断建议
```bash
curl -X POST http://localhost:8080/api/ai/diagnosis \
  -H "Content-Type: application/json" \
  -d '{"symptom": "头痛伴发热"}'
```

### 病历摘要
```bash
curl -X POST http://localhost:8080/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"symptom": "患者病历内容..."}'
```

### 健康咨询
```bash
curl -X POST http://localhost:8080/api/ai/consultation \
  -H "Content-Type: application/json" \
  -d '{"symptom": "如何预防高血压？"}'
```

### 批量测试脚本
```bash
# 运行所有测试
./test-api.sh
```

## 📊 API文档

### 诊断建议接口
- **URL**: `POST /api/ai/diagnosis`
- **参数**:
  ```json
  {
    "symptom": "患者症状描述"
  }
  ```
- **响应**:
  ```json
  {
    "result": "AI诊断建议",
    "success": true,
    "message": "诊断成功",
    "timestamp": 1234567890
  }
  ```

### 病历摘要接口
- **URL**: `POST /api/ai/summarize`
- **参数**: 病历内容
- **响应**: 结构化摘要

### 健康咨询接口
- **URL**: `POST /api/ai/consultation`
- **参数**: 健康问题
- **响应**: 专业建议

## 🔧 核心功能

### 1. 智能诊断建议
- 基于症状的初步诊断建议
- 包含可能的疾病、检查建议、缓解措施
- 专业的医疗风险提示

### 2. 病历摘要生成
- 自动提取病历关键信息
- 结构化输出患者信息、主诉、病史等
- 便于医生快速了解患者情况

### 3. 健康咨询服务
- 回答常见健康问题
- 提供健康生活建议
- 强调专业医疗的重要性

## 🏗️ 技术架构

### 分层架构
- **Controller层**: API接口处理
- **Service层**: 业务逻辑和AI调用
- **Model层**: 数据模型定义
- **Config层**: 配置管理

### 核心技术栈
- Spring Boot 3.2.0
- Spring AI 1.0.0-M1
- 通义千qwen-turbo
- Lombok
- Actuator

### 监控配置
- 健康检查：`/actuator/health`
- 系统信息：`/actuator/info`
- 指标监控：`/actuator/metrics`
- Prometheus：`/actuator/prometheus`

## 📈 实战要点

### 1. 提示词工程
```java
// 医疗场景的提示词设计
String prompt = """
    角色：明确AI的专业身份
    任务：具体的分析要求
    输入：用户提供的信息
    输出：期望的格式和内容
    约束：重要的限制和提醒
    """;
```

### 2. 异常处理
```java
// 分层异常处理
try {
    // AI调用
} catch (Exception e) {
    log.error("AI模型调用失败", e);
    throw new RuntimeException("服务暂时不可用，请稍后重试", e);
}
```

### 3. 日志记录
```java
// 分级日志记录
log.info("业务流程关键节点");     // 关键业务流程
log.debug("调试信息");          // 详细调试信息
log.error("异常情况", e);        // 错误信息
log.warn("警告信息");           // 潜在问题
```

## 🎯 扩展方向

### 1. 对话记忆功能
- 实现多轮对话
- 保存用户上下文
- 个性化服务

### 2. RAG知识库
- 集成医疗知识库
- 基于检索的增强生成
- 提高回答准确性

### 3. 多模态支持
- 医疗影像分析
- 语音识别和合成
- 视频问诊

### 4. 个性化推荐
- 基于用户历史记录
- 个性化健康建议
- 智能提醒

## 🛡️ 安全考虑

### 1. API Key管理
- 环境变量存储
- 定期轮换
- 权限控制

### 2. 数据安全
- 敏感信息过滤
- 数据脱敏处理
- 访问日志记录

### 3. 使用限制
- 请求频率限制
- Token使用量控制
- 成本监控

## 📊 性能监控

### 关键指标
- API响应时间
- 错误率统计
- Token使用量
- 系统资源使用

### 监控工具
- Spring Boot Actuator
- Prometheus + Grafana
- 日志分析系统

## 🤝 贡献指南

欢迎提交Issue和Pull Request来改进这个项目！

### 开发流程
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

### 代码规范
- 遵循Spring Boot最佳实践
- 添加适当的日志记录
- 编写单元测试
- 更新文档

## 📄 许可证

MIT License

## 📞 联系方式

- 作者：Mr.Krab
- 邮箱：pqjrkwem@gmail.com
- 项目地址：[GitHub Repository]

---

**注意**: 这是一个演示项目，仅用于学习和研究目的。在实际医疗应用中，请确保符合相关法规和标准，AI建议不能替代专业医生的诊断。

**Mr.Krab pqjrkwem@gmail.com 🦀**