# MCP Obsidian 服务器配置指南

## 配置步骤

### 1. 找到Claude配置文件

根据您的操作系统，Claude配置文件位于：

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```
~/.config/Claude/claude_desktop_config.json
```

### 2. 添加Obsidian MCP配置

将以下配置添加到您的`claude_desktop_config.json`文件中：

```json
{
  "mcpServers": {
    "obsidian": {
      "command": "npx",
      "args": [
        "-y",
        "@jacksteamdev/obsidian-mcp-server"
      ],
      "env": {
        "OBSIDIAN_API_KEY": "76e25988383c135f38bc48aa54387551cf372cefee414a26a39fb2bb058ae6f1",
        "OBSIDIAN_API_URL": "http://127.0.0.1:27124"
      }
    }
  }
}
```

### 3. 启动Obsidian Local REST API

确保Obsidian的Local REST API插件已启用：

1. 打开Obsidian
2. 进入 `Settings` → `Community plugins`
3. 启用 `Local REST API` 插件
4. 确保API服务运行在端口27124

### 4. 重启Claude Desktop

重启Claude Desktop应用以加载新的MCP配置。

### 5. 验证配置

重启后，您应该能够在Claude中使用Obsidian相关的MCP工具。

## 完整配置示例

如果您需要包含其他MCP服务器的完整配置示例：

```json
{
  "mcpServers": {
    "obsidian": {
      "command": "npx",
      "args": [
        "-y",
        "@jacksteamdev/obsidian-mcp-server"
      ],
      "env": {
        "OBSIDIAN_API_KEY": "76e25988383c135f38bc48aa54387551cf372cefee414a26a39fb2bb058ae6f1",
        "OBSIDIAN_API_URL": "http://127.0.0.1:27124"
      }
    },
    "sequential-thinking": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-sequential-thinking"
      ]
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/path/to/your/allowed/directory"
      ]
    }
  }
}
```

## 故障排除

### 常见问题

1. **Obsidian API未启动**
   - 确保Obsidian已启动
   - 检查Local REST API插件是否启用
   - 验证端口27124是否被占用

2. **API密钥无效**
   - 检查API密钥是否正确
   - 在Obsidian中重新生成API密钥

3. **网络连接问题**
   - 确保URL使用`http://`而不是`https://`
   - 检查本地防火墙设置

4. **MCP服务器未加载**
   - 重启Claude Desktop
   - 检查配置文件语法是否正确
   - 查看Claude Desktop日志

## 验证命令

配置完成后，您可以通过以下方式验证：

1. 在Claude Desktop中尝试使用Obsidian相关的工具
2. 检查Claude Desktop的日志文件
3. 在Obsidian中测试API连接

## 文档保存到Obsidian

配置完成后，您可以使用以下命令将教程文档保存到Obsidian：

```
请将Spring-AI-Alibaba-实战教程.md文件保存到我的Obsidian知识库中
```

---

**注意：** 请确保您已经备份了原始的配置文件，以防配置错误时可以恢复。