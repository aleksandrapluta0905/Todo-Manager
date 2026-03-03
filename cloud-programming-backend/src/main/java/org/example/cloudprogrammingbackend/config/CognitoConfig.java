package org.example.cloudprogrammingbackend.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "aws.cognito")
@Getter
@Setter
public class CognitoConfig {

    private String region;

    private String userPoolId;

    private String clientId;

    private String clientSecret;
}
