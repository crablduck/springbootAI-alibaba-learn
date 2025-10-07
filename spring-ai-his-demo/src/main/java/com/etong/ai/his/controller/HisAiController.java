package com.etong.ai.his.controller;

import com.etong.ai.his.service.AiService;
import com.etong.ai.his.model.DiagnosisRequest;
import com.etong.ai.his.model.AiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@Slf4j
public class HisAiController {

    @Autowired
    private AiService aiService;

    /**
     * 诊断建议接口
     * 根据患者症状提供可能的诊断建议
     */
    @PostMapping("/diagnosis")
    public ResponseEntity<AiResponse> askDiagnosis(@RequestBody DiagnosisRequest request) {
        log.info("收到诊断请求: {}", request.getSymptom());

        try {
            String result = aiService.askDiagnosis(request.getSymptom());
            AiResponse response = new AiResponse(result, true, "诊断成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("诊断请求处理失败", e);
            AiResponse errorResponse = new AiResponse(null, false, "诊断处理失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    /**
     * 病历摘要接口
     * 根据病历内容生成摘要
     */
    @PostMapping("/summarize")
    public ResponseEntity<AiResponse> summarizeMedicalRecord(@RequestBody DiagnosisRequest request) {
        log.info("收到病历摘要请求");

        try {
            String result = aiService.summarizeMedicalRecord(request.getSymptom());
            AiResponse response = new AiResponse(result, true, "摘要生成成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("病历摘要生成失败", e);
            AiResponse errorResponse = new AiResponse(null, false, "摘要生成失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    /**
     * 健康检查接口
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Spring AI HIS系统运行正常");
    }

    /**
     * 系统信息接口
     */
    @GetMapping("/info")
    public ResponseEntity<String> info() {
        return ResponseEntity.ok("Spring AI Alibaba HIS Demo v1.0.0 - 医疗信息系统AI集成演示");
    }

    /**
     * 健康咨询接口
     */
    @PostMapping("/consultation")
    public ResponseEntity<AiResponse> healthConsultation(@RequestBody DiagnosisRequest request) {
        log.info("收到健康咨询请求: {}", request.getSymptom());

        try {
            String result = aiService.healthConsultation(request.getSymptom());
            AiResponse response = new AiResponse(result, true, "咨询完成");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("健康咨询处理失败", e);
            AiResponse errorResponse = new AiResponse(null, false, "咨询处理失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }
}