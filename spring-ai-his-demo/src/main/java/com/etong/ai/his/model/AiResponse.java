package com.etong.ai.his.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiResponse {
    private String result;
    private boolean success;
    private String message;
    private long timestamp;

    public AiResponse(String result, boolean success, String message) {
        this.result = result;
        this.success = success;
        this.message = message;
        this.timestamp = System.currentTimeMillis();
    }
}