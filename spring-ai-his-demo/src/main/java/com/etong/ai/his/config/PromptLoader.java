package com.etong.ai.his.config;

import com.alibaba.cloud.nacos.NacosConfigProperties;
import com.alibaba.nacos.api.config.ConfigService;
import com.alibaba.nacos.api.config.listener.Listener;
import com.alibaba.nacos.api.exception.NacosException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;

@Slf4j
@Component
@RefreshScope
public class PromptLoader {

    @Value("${spring.application.name}")
    private String appName;

    @Autowired
    private ConfigService configService;

    @Autowired
    private NacosConfigProperties nacosConfigProperties;

    private Map<String, String> promptCache = new ConcurrentHashMap<>();

    @PostConstruct
    public void loadPrompts() throws NacosException {
        log.info("开始加载Prompt模板配置...");

        loadPrompt("prompt_his_internist.yaml");
        loadPrompt("prompt_his_pediatrics.yaml");
        loadPrompt("prompt_his_surgery.yaml");

        log.info("Prompt模板配置加载完成");
    }

    private void loadPrompt(String dataId) throws NacosException {
        try {
            String group = nacosConfigProperties.getGroup();
            String content = configService.getConfig(dataId, group, 5000);

            if (content == null || content.trim().isEmpty()) {
                log.warn("Prompt配置为空: {}", dataId);
                return;
            }

            promptCache.put(dataId, content);
            log.info("加载Prompt配置成功: {}", dataId);

            // 添加配置监听器
            configService.addListener(dataId, group, new Listener() {
                @Override
                public Executor getExecutor() {
                    return null;
                }

                @Override
                public void receiveConfigInfo(String newConfig) {
                    log.info("[Prompt配置更新] {}", dataId);
                    promptCache.put(dataId, newConfig);
                }
            });

        } catch (NacosException e) {
            log.error("加载Prompt配置失败: {}", dataId, e);
            throw e;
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
        log.info("手动刷新Prompt配置...");
        try {
            loadPrompts();
        } catch (NacosException e) {
            log.error("刷新Prompt配置失败", e);
        }
    }
}