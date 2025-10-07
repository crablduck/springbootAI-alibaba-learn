package com.etong.ai.his;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@SpringBootApplication
public class HisAiApplication {
    public static void main(String[] args) {
        log.info("正在启动Spring AI Alibaba HIS演示系统...");
        SpringApplication.run(HisAiApplication.class, args);
        log.info("Spring AI Alibaba HIS演示系统已启动完成");
    }
}