package org.example.cloudprogrammingbackend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.example.cloudprogrammingbackend.exception.ApplicationException;
import org.springframework.stereotype.Service;

import java.util.Base64;
import java.util.Map;

@Service
public class JwtService {

    private final ObjectMapper mapper = new ObjectMapper();

    public String extractEmail(String jwt) {
        try {
            String[] parts = jwt.split("\\.");
            String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
            Map<String, Object> payload = mapper.readValue(payloadJson, Map.class);
            return (String) payload.get("email");
        } catch (Exception e) {
            throw new ApplicationException("auth/01", "Invalid JWT token", 400);
        }
    }
}