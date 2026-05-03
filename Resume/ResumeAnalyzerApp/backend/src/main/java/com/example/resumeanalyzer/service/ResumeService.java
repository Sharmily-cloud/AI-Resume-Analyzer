package com.example.resumeanalyzer.service;

import com.example.resumeanalyzer.dto.AnalysisResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${nlp.service.url:http://localhost:8000}")
    private String nlpServiceUrl;

    public AnalysisResponse analyze(MultipartFile file, String jobDescription) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            
            // Add the file
            ByteArrayResource fileResource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            };
            body.add("file", fileResource);
            
            // Add the job description
            body.add("job_description", jobDescription);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            log.info("Calling NLP service at {}/analyze", nlpServiceUrl);
            
            return restTemplate.postForObject(
                    nlpServiceUrl + "/analyze", 
                    requestEntity, 
                    AnalysisResponse.class
            );

        } catch (IOException e) {
            log.error("Error reading file", e);
            throw new RuntimeException("Could not read uploaded file", e);
        } catch (Exception e) {
            log.error("Error communicating with NLP service", e);
            throw new RuntimeException("NLP service error: " + e.getMessage(), e);
        }
    }
}
