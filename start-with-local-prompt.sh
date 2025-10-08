#!/bin/bash

# 启动Spring AI应用（使用本地Prompt配置）
echo "正在启动Spring AI HIS应用（本地Prompt模式）..."

# 编译并启动应用
mvn clean compile spring-boot:run &
APP_PID=$!

# 等待应用启动
echo "等待应用启动..."
sleep 15

# 检查应用是否启动成功
if curl -f http://localhost:8080/ai/department/health > /dev/null 2>&1; then
    echo "✅ 应用启动成功！"

    # 运行测试
    echo "🧪 开始测试功能..."

    echo ""
    echo "=== 测试1：内科场景 ==="
    curl -s "http://localhost:8080/ai/department?department=internist&question=持续低热三天怎么办"

    echo ""
    echo ""
    echo "=== 测试2：儿科场景 ==="
    curl -s "http://localhost:8080/ai/department?department=pediatrics&question=孩子晚上咳嗽厉害怎么办"

    echo ""
    echo ""
    echo "=== 测试3：外科场景 ==="
    curl -s "http://localhost:8080/ai/department?department=surgery&question=阑尾炎需要手术吗"

    echo ""
    echo ""
    echo "=== 测试完成 ==="

    # 停止应用
    echo "停止应用..."
    kill $APP_PID
    wait $APP_PID 2>/dev/null

    echo "✅ 测试完成"
else
    echo "❌ 应用启动失败"
    kill $APP_PID 2>/dev/null
    exit 1
fi