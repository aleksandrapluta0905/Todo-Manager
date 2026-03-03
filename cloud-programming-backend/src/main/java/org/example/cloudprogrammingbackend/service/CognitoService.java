package org.example.cloudprogrammingbackend.service;

import org.example.cloudprogrammingbackend.config.CognitoConfig;
import org.example.cloudprogrammingbackend.exception.ApplicationException;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AttributeType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AuthFlowType;
import software.amazon.awssdk.services.cognitoidentityprovider.model.CodeMismatchException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.ConfirmSignUpRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.ExpiredCodeException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InitiateAuthRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InitiateAuthResponse;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InvalidParameterException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.InvalidPasswordException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.NotAuthorizedException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.SignUpRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.UserNotConfirmedException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.UserNotFoundException;
import software.amazon.awssdk.services.cognitoidentityprovider.model.UsernameExistsException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
public class CognitoService {

    private final CognitoConfig config;

    private final CognitoIdentityProviderClient cognito;

    public CognitoService(CognitoConfig config) {
        this.config = config;
        this.cognito = CognitoIdentityProviderClient.builder()
                .region(Region.of(config.getRegion()))
                .build();
    }

    private String calculateSecretHash(String username) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(config.getClientSecret().getBytes(), "HmacSHA256"));
            mac.update(username.getBytes());
            byte[] rawHmac = mac.doFinal(config.getClientId().getBytes());
            return Base64.getEncoder().encodeToString(rawHmac);
        } catch (Exception e) {
            throw new RuntimeException("Error calculating Cognito secret hash", e);
        }
    }

    public String signUp(String email, String password) {
        SignUpRequest request = SignUpRequest.builder()
                .clientId(config.getClientId())
                .username(email)
                .password(password)
                .secretHash(calculateSecretHash(email))
                .userAttributes(AttributeType.builder()
                        .name("email").value(email).build())
                .build();

        try {
            cognito.signUp(request);
            return "User registered successfully, confirmation required.";
        } catch (UsernameExistsException e) {
            throw new ApplicationException("cognito/signup/01", "User with this email already exists.", 409); // 409 Conflict
        } catch (InvalidPasswordException e) {
            throw new ApplicationException("cognito/signup/02", "Password does not meet complexity requirements: " + e.getMessage(), 400); // 400 Bad Request
        } catch (InvalidParameterException e) {
            throw new ApplicationException("cognito/signup/03", "Invalid sign-up parameters: " + e.getMessage(), 400); // 400 Bad Request
        } catch (Exception e) {
            throw new ApplicationException("cognito/signup/04", "Cognito sign-up failed: " + e.getMessage(), 500);
        }
    }

    public String login(String email, String password) {
        Map<String, String> authParams = new HashMap<>();
        authParams.put("USERNAME", email);
        authParams.put("PASSWORD", password);
        authParams.put("SECRET_HASH", calculateSecretHash(email));

        InitiateAuthRequest request = InitiateAuthRequest.builder()
                .clientId(config.getClientId())
                .authFlow(AuthFlowType.USER_PASSWORD_AUTH)
                .authParameters(authParams)
                .build();

        try {
            InitiateAuthResponse response = cognito.initiateAuth(request);

            if (response.authenticationResult() == null) {
                throw new ApplicationException("cognito/login/01", "Authentication required next step (e.g., MFA).", 401);
            }

            return response.authenticationResult().idToken();
        } catch (NotAuthorizedException e) {
            throw new ApplicationException("cognito/login/02", "Invalid username or password, or account is not confirmed.", 401); // 401 Unauthorized
        } catch (UserNotFoundException e) {
            throw new ApplicationException("cognito/login/03", "Invalid username or password.", 401); // 401 Unauthorized (Dla bezpieczeństwa zwracamy to samo, co przy złym haśle)
        } catch (UserNotConfirmedException e) {
            throw new ApplicationException("cognito/login/04", "User is not confirmed. Please confirm your account.", 403); // 403 Forbidden
        } catch (Exception e) {
            throw new ApplicationException("cognito/login/05", "Cognito login failed: " + e.getMessage(), 500);
        }
    }

    public void confirmSignUp(String email, String code) {
        ConfirmSignUpRequest request = ConfirmSignUpRequest.builder()
                .clientId(config.getClientId())
                .username(email)
                .confirmationCode(code)
                .secretHash(calculateSecretHash(email))
                .build();

        try {
            cognito.confirmSignUp(request);
        } catch (CodeMismatchException e) {
            throw new ApplicationException("cognito/confirm/01", "Invalid confirmation code.", 400); // 400 Bad Request
        } catch (ExpiredCodeException e) {
            throw new ApplicationException("cognito/confirm/02", "Confirmation code has expired.", 400); // 400 Bad Request
        } catch (NotAuthorizedException e) {
            throw new ApplicationException("cognito/confirm/03", "Account already confirmed or unauthorized access.", 403); // 403 Forbidden
        } catch (Exception e) {
            throw new ApplicationException("cognito/confirm/04", "Cognito confirmation failed: " + e.getMessage(), 500);
        }
    }

}