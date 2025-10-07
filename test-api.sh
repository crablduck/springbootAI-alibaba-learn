#!/bin/bash

# Spring AI HIS Demo API测试脚本
# 作者：Mr.Krab

echo "🚀 Spring AI HIS Demo API测试开始..."
echo "=================================="

# 健康检查
echo "1. 🏥 系统健康检查..."
curl -s -X GET http://localhost:8080/api/ai/health | jq .

echo -e "\n2. 📋 系统信息..."
curl -s -X GET http://localhost:8080/api/ai/info

echo -e "\n3. 🔍 诊断建议测试..."
curl -s -X POST http://localhost:8080/api/ai/diagnosis \
  -H "Content-Type: application/json" \
  -d '{"symptom": "头痛伴发热，体温38.5度，已持续2天"}' | jq .

echo -e "\n4. 📝 病历摘要测试..."
curl -s -X POST http://localhost:8080/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"symptom": "患者张三，男，45岁。主诉：胸痛3小时。现病史：患者3小时前出现胸骨后压榨性疼痛，向左肩放射，伴有出汗、恶心。既往史：高血压5年，吸烟20年。查体：BP 160/100mmHg，心率92次/分，律齐。心电图：V1-V4导联ST段抬高。诊断：急性前壁心肌梗死。治疗：立即溶栓治疗，阿司匹林300mg嚼服，硝酸甘油舌下含服。"}' | jq .

echo -e "\n5. 💬 健康咨询测试..."
curl -s -X POST http://localhost:8080/api/ai/consultation \
  -H "Content-Type: application/json" \
  -d '{"symptom": "请问如何预防高血压？有什么生活习惯建议？"}' | jq .

echo -e "\n✅ 测试完成！"