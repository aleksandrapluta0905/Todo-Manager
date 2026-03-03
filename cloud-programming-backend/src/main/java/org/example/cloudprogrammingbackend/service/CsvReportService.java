package org.example.cloudprogrammingbackend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.example.cloudprogrammingbackend.dto.TodoListResponse;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.SdkBytes;
import software.amazon.awssdk.services.lambda.LambdaClient;
import software.amazon.awssdk.services.lambda.model.InvokeRequest;
import software.amazon.awssdk.services.lambda.model.InvokeResponse;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CsvReportService {

    private final LambdaClient lambdaClient;
    private final ObjectMapper objectMapper;

    public CsvReportService(ObjectMapper objectMapper) {
        this.lambdaClient = LambdaClient.create();
        this.objectMapper = objectMapper;
    }

    public String createCsvReport(List<TodoListResponse> todoLists) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("todoLists", todoLists);

            String payloadJson = objectMapper.writeValueAsString(payload);

            InvokeRequest invokeRequest = InvokeRequest.builder()
                    .functionName("todo-report-generator")
                    .payload(SdkBytes.fromUtf8String(payloadJson))
                    .build();

            InvokeResponse response = lambdaClient.invoke(invokeRequest);
            String result = response.payload().asUtf8String();

            JsonNode jsonResponse = objectMapper.readTree(result);

            if (jsonResponse.has("statusCode") && jsonResponse.get("statusCode").asInt() != 200) {
                String error = jsonResponse.has("body") ? jsonResponse.get("body").asText() : "Unknown error";
                throw new RuntimeException("Lambda error: " + error);
            }

            if (jsonResponse.has("body")) {
                String body = jsonResponse.get("body").asText();

                if (body.startsWith("{") && body.contains("csv_url")) {
                    JsonNode bodyJson = objectMapper.readTree(body);
                    if (bodyJson.has("csv_url")) {
                        return bodyJson.get("csv_url").asText();
                    }
                }
                return body;
            }

            throw new RuntimeException("Invalid response format from Lambda");

        } catch (Exception e) {
            throw new RuntimeException("Błąd przy wywołaniu Lambdy: " + e.getMessage(), e);
        }
    }
}