#!/bin/bash

# 测试动态Prompt管理功能
echo "开始测试动态Prompt管理功能..."

# 启动应用
echo "正在启动Spring AI HIS应用..."
mvn spring-boot:run &
APP_PID=$!

# 等待应用启动
echo "等待应用启动..."
sleep 30

# 测试1：内科场景
echo "测试1：内科场景"
curl -X GET "http://localhost:8080/ai/department?department=internist&question=持续低热三天怎么办"
echo -e "\n"

# 测试2：儿科场景
echo "测试2：儿科场景"
curl -X GET "http://localhost:8080/ai/department?department=pediatrics&question=孩子晚上咳嗽厉害怎么办"
echo -e "\n"

# 测试3：外科场景
echo "测试3：外科场景"
curl -X GET "http://localhost:8080/ai/department?department=surgery&question=阑尾炎需要手术吗"
echo -e "\n"

# 测试4：POST请求
echo "测试4：POST请求"
curl -X POST "http://localhost:8080/ai/department/ask?department=internist" \
  -H "Content-Type: application/json" \
  -d '{"question": "我最近经常头痛，可能是什么原因？"}'
echo -e "\n"

# 测试5：健康检查
echo "测试5：健康检查"
curl -X GET "http://localhost:8080/ai/department/health"
echo -e "\n"

# 停止应用
echo "测试完成，停止应用..."
kill $APP_PID

echo "测试结束"