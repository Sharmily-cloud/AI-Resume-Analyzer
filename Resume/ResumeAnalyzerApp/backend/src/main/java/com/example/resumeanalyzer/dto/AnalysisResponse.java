package com.example.resumeanalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AnalysisResponse {
    private List<String> extractedSkills;
    private List<String> missingSkills;
    private List<String> improvementSuggestions;
    private double similarityScore;
}
