# Nacos配置部署指南

## 快速启动Nacos（Docker方式）

### 方式1：使用Docker Compose（推荐）

```bash
# 启动Nacos服务（standalone模式）
docker-compose -f docker-compose-simple.yml up -d

# 查看日志
docker-compose -f docker-compose-simple.yml logs -f

# 停止服务
docker-compose -f docker-compose-simple.yml down
```

### 方式2：直接运行Docker容器

```bash
# 启动Nacos单机版
docker run --name nacos-server -e MODE=standalone \
  -p 8848:8848 -p 9848:9848 \
  -d nacos/nacos-server:v3.1.0
```

### 方式3：使用MySQL作为数据源

```bash
# 启动完整环境（Nacos + MySQL）
docker-compose up -d
```

## 访问Nacos控制台

- **地址**: http://localhost:8848/nacos
- **用户名**: nacos
- **密码**: nacos

## 创建Prompt配置

### 1. 创建命名空间

在Nacos控制台创建命名空间：
- **命名空间ID**: `spring-ai-his`
- **命名空间名称**: `Spring AI HIS`

### 2. 创建配置

在`AI_PROMPT`组下创建以下配置：

#### 内科Prompt配置
- **Data ID**: `prompt_his_internist.yaml`
- **Group**: `AI_PROMPT`
- **配置格式**: `YAML`
- **配置内容**:
```yaml
name: internist_qa
version: v1.0
description: 内科医生问答模板
content: |
  你是一名专业的内科医生，请基于医学常识和患者症状，给出可能的诊断建议。
  请注意：
  1. 回答要专业、准确
  2. 给出可能的病因分析
  3. 建议相应的检查项目
  4. 必要时建议就医

  当前问题：{{question}}

  请以专业内科医生的口吻回答：
```

#### 儿科Prompt配置
- **Data ID**: `prompt_his_pediatrics.yaml`
- **Group**: `AI_PROMPT`
- **配置格式**: `YAML`
- **配置内容**:
```yaml
name: pediatrics_qa
version: v1.0
description: 儿科医生问答模板
content: |
  你是一名儿科医生，请用简明易懂的语言回答家长的问题。
  请注意：
  1. 使用温和、亲切的语气
  2. 避免使用过度专业的医学术语
  3. 给出实用的家庭护理建议
  4. 明确指出需要立即就医的危险信号

  当前问题：{{question}}

  请以儿科医生的口吻回答：
```

#### 外科Prompt配置
- **Data ID**: `prompt_his_surgery.yaml`
- **Group**: `AI_PROMPT`
- **配置格式**: `YAML`
- **配置内容**:
```yaml
name: surgery_qa
version: v1.0
description: 外科医生问答模板
content: |
  你是一名外科医生，请基于外科专业知识回答患者的问题。
  请注意：
  1. 重点关注手术治疗的可能性
  2. 说明手术的适应症和禁忌症
  3. 解释术前准备和术后护理要点
  4. 评估手术风险和预后

  当前问题：{{question}}

  请以外科医生的口吻回答：
```

## 应用配置切换

### 本地模式（默认）

```yaml
# application.yml
spring:
  ai:
    prompt:
      source: local
```

### Nacos模式

```yaml
# application.yml
spring:
  ai:
    prompt:
      source: nacos

# bootstrap.yml
spring:
  cloud:
    nacos:
      config:
        server-addr: localhost:8848
        group: AI_PROMPT
        namespace: spring-ai-his
        refresh-enabled: true
```

## 测试动态配置

### 1. 启动应用

```bash
# 使用Nacos配置
./start-with-nacos-prompt.sh

# 使用本地配置
./start-with-local-prompt.sh
```

### 2. 测试接口

```bash
# 内科咨询
curl "http://localhost:8080/ai/department?department=internist&question=持续低热三天怎么办"

# 儿科咨询
curl "http://localhost:8080/ai/department?department=pediatrics&question=孩子晚上咳嗽厉害怎么办"

# 刷新配置
curl -X POST "http://localhost:8080/ai/department/refresh?department=internist"
```

### 3. 验证热更新

1. 启动应用
2. 在Nacos控制台修改Prompt配置
3. 观察应用日志是否收到配置更新通知
4. 再次调用接口，验证配置是否生效

## 常见问题

### 1. Nacos连接失败

检查：
- Nacos服务是否启动
- 网络连接是否正常
- 配置的地址和端口是否正确

### 2. 配置加载失败

检查：
- Data ID是否正确
- Group是否匹配
- 命名空间是否正确

### 3. 热更新不生效

检查：
- `refresh-enabled` 是否设置为 `true`
- 应用是否添加了 `@RefreshScope` 注解
- Nacos监听器是否正确注册

## 生产环境建议

1. **使用MySQL作为数据源**：避免数据丢失
2. **配置集群模式**：提高可用性
3. **开启认证**：保障安全
4. **定期备份**：防止配置丢失
5. **监控告警**：及时发现问题