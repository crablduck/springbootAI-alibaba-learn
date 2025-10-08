package com.etong.ai.his.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "prompt")
public class PromptConfig {

    private String source = "nacos";

    private NacosConfig nacos = new NacosConfig();

    @Data
    public static class NacosConfig {
        private String group = "AI_PROMPT";
        private String namespace = "spring-ai-his";
        private boolean refreshEnabled = true;
    }
}