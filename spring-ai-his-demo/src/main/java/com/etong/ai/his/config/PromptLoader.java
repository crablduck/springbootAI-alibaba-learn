package com.etong.ai.his.config;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.util.FileCopyUtils;

import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RefreshScope
public class PromptLoader {

    @Value("${spring.application.name}")
    private String appName;

    private Map<String, String> promptCache = new ConcurrentHashMap<>();

    @PostConstruct
    public void loadPrompts() {
        log.info("开始加载本地Prompt模板配置...");

        loadPromptFromLocal("prompt_his_internist.yaml");
        loadPromptFromLocal("prompt_his_pediatrics.yaml");
        loadPromptFromLocal("prompt_his_surgery.yaml");

        log.info("本地Prompt模板配置加载完成，共加载 {} 个模板", promptCache.size());
    }

    
    private void loadPromptFromLocal(String dataId) {
        try {
            ClassPathResource resource = new ClassPathResource("prompts/" + dataId);
            if (!resource.exists()) {
                log.warn("本地Prompt配置文件不存在: {}", dataId);
                return;
            }

            try (Reader reader = new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8)) {
                String content = FileCopyUtils.copyToString(reader);

                if (content == null || content.trim().isEmpty()) {
                    log.warn("本地Prompt配置为空: {}", dataId);
                    return;
                }

                promptCache.put(dataId, content);
                log.info("从本地加载Prompt配置成功: {}", dataId);
            }

        } catch (IOException e) {
            log.error("从本地加载Prompt配置失败: {}", dataId, e);
        }
    }

    public String getPrompt(String dataId) {
        String prompt = promptCache.get(dataId);
        if (prompt == null) {
            log.warn("未找到Prompt配置: {}", dataId);
            return "你是一名专业医生，请基于医学常识回答问题。当前问题：{{question}}";
        }
        return prompt;
    }

    public Map<String, String> getAllPrompts() {
        return new ConcurrentHashMap<>(promptCache);
    }

    public void refreshPrompts() {
        log.info("手动刷新本地Prompt配置...");
        promptCache.clear();
        loadPrompts();
    }
}