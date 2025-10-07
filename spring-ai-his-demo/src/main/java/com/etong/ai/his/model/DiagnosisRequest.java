package com.etong.ai.his.model;

import lombok.Data;
import org.hibernate.validator.constraints.Length;

@Data
public class DiagnosisRequest {

    @Length(min = 1, message = "症状描述不能为空")
    private String symptom;

    private String patientId;
    private String age;
    private String gender;
    private String medicalHistory;
}