package com.etong.ai.his.service;

import com.etong.ai.his.config.PromptLoader;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class DepartmentAiService {

    @Autowired
    private PromptLoader promptLoader;

    @Autowired
    private ChatModel chatModel;

    private ChatClient chatClient;

    @Autowired
    public void setChatClient(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public String askByDepartment(String department, String question) {
        log.info("收到{}科室的咨询问题: {}", department, question);

        String dataId = "prompt_his_" + department + ".yaml";
        String promptTemplate = promptLoader.getPrompt(dataId);

        // 解析模板并替换变量
        String prompt = parsePromptTemplate(promptTemplate, question);

        log.debug("生成的Prompt: {}", prompt);

        try {
            // 使用Spring AI ChatClient调用模型
            String response = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            log.info("AI回复成功，科室: {}, 问题: {}", department, question);
            return response;

        } catch (Exception e) {
            log.error("AI调用失败，科室: {}, 问题: {}", department, question, e);
            return "抱歉，系统暂时无法处理您的问题，请稍后再试或联系人工客服。";
        }
    }

    private String parsePromptTemplate(String template, String question) {
        if (template == null || template.trim().isEmpty()) {
            return "你是一名专业医生，请基于医学常识回答问题。当前问题：" + question;
        }

        // 替换模板中的变量
        String parsed = template.replace("{{question}}", question);
        parsed = parsed.replace("{question}", question);

        // 如果模板中有department变量，也进行替换
        parsed = parsed.replace("{{department}}", extractDepartmentName());
        parsed = parsed.replace("{department}", extractDepartmentName());

        return parsed;
    }

    private String extractDepartmentName() {
        // 可以根据需要扩展科室名称映射
        return "医生";
    }

    public String refreshPrompt(String department) {
        try {
            String dataId = "prompt_his_" + department + ".yaml";
            promptLoader.refreshPrompts();
            return "Prompt配置刷新成功: " + dataId;
        } catch (Exception e) {
            log.error("刷新Prompt配置失败", e);
            return "Prompt配置刷新失败: " + e.getMessage();
        }
    }
}