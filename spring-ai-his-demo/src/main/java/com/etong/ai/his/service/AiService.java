package com.etong.ai.his.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class AiService {

    @Autowired
    private ChatClient chatClient;

    /**
     * 诊断建议
     * 根据患者症状提供可能的诊断建议
     */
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
            log.debug("AI响应: {}", response);

            return response;
        } catch (Exception e) {
            log.error("AI模型调用失败", e);
            throw new RuntimeException("AI诊断服务暂时不可用，请稍后重试", e);
        }
    }

    /**
     * 病历摘要生成
     * 根据病历内容生成结构化摘要
     */
    public String summarizeMedicalRecord(String medicalRecord) {
        log.info("开始处理病历摘要请求");

        try {
            // 构建摘要提示词
            String prompt = buildSummaryPrompt(medicalRecord);
            log.debug("摘要提示词: {}", prompt);

            // 调用AI模型
            String response = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("病历摘要生成完成");
            log.debug("AI响应: {}", response);

            return response;
        } catch (Exception e) {
            log.error("AI模型调用失败", e);
            throw new RuntimeException("AI摘要服务暂时不可用，请稍后重试", e);
        }
    }

    /**
     * 健康咨询
     * 通用健康问题回答
     */
    public String healthConsultation(String question) {
        log.info("收到健康咨询问题: {}", question);

        try {
            // 构建健康咨询提示词
            String prompt = buildHealthPrompt(question);

            // 调用AI模型
            String response = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("健康咨询问题回答完成");
            return response;
        } catch (Exception e) {
            log.error("健康咨询失败", e);
            throw new RuntimeException("健康咨询服务暂时不可用", e);
        }
    }

    /**
     * 构建诊断提示词
     */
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

    /**
     * 构建病历摘要提示词
     */
    private String buildSummaryPrompt(String medicalRecord) {
        return String.format("""
            你是一名医疗信息专家，请为以下病历内容生成结构化摘要。

            病历内容：%s

            请按照以下格式整理：
            ## 患者基本信息
            （提取基本信息）

            ## 主诉
            （主要症状和就诊原因）

            ## 现病史
            （疾病发生发展过程）

            ## 既往史
            （过往疾病和治疗历史）

            ## 检查结果
            （重要检查和检验结果）

            ## 诊断
            （医生的诊断结果）

            ## 治疗方案
            （建议的治疗措施）

            ## 注意事项
            （需要关注的重要事项）

            请确保摘要简洁、准确、重点突出。
            """, medicalRecord);
    }

    /**
     * 构建健康咨询提示词
     */
    private String buildHealthPrompt(String question) {
        return String.format("""
            你是一名专业的健康顾问，请回答以下健康咨询问题。

            问题：%s

            回答原则：
            1. 基于医学知识给出准确信息
            2. 语言通俗易懂，避免过多专业术语
            3. 强调重要健康建议
            4. 必要时建议咨询专业医生
            5. 不提供具体药物剂量和用药指导

            请用中文回答。
            """, question);
    }
}