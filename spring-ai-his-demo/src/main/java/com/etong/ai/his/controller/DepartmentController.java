package com.etong.ai.his.controller;

import com.etong.ai.his.service.DepartmentAiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/ai/department")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentAiService departmentAiService;

    @GetMapping
    public ResponseEntity<String> ask(@RequestParam String department, @RequestParam String question) {
        log.info("收到科室咨询请求 - 科室: {}, 问题: {}", department, question);

        try {
            String response = departmentAiService.askByDepartment(department, question);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("处理科室咨询请求失败", e);
            return ResponseEntity.internalServerError()
                    .body("系统处理失败: " + e.getMessage());
        }
    }

    @PostMapping("/ask")
    public ResponseEntity<String> askWithBody(@RequestParam String department, @RequestBody AskRequest request) {
        log.info("收到科室咨询请求(POST) - 科室: {}, 问题: {}", department, request.getQuestion());

        try {
            String response = departmentAiService.askByDepartment(department, request.getQuestion());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("处理科室咨询请求失败", e);
            return ResponseEntity.internalServerError()
                    .body("系统处理失败: " + e.getMessage());
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<String> refreshPrompt(@RequestParam String department) {
        log.info("收到Prompt刷新请求 - 科室: {}", department);

        try {
            String response = departmentAiService.refreshPrompt(department);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("刷新Prompt配置失败", e);
            return ResponseEntity.internalServerError()
                    .body("刷新失败: " + e.getMessage());
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Department AI Service is running");
    }

    public static class AskRequest {
        private String question;

        public String getQuestion() {
            return question;
        }

        public void setQuestion(String question) {
            this.question = question;
        }
    }
}