package org.example.cloudprogrammingbackend.controller;

import org.example.cloudprogrammingbackend.dto.AuthConfirmRequest;
import org.example.cloudprogrammingbackend.dto.AuthStatusResponse;
import org.example.cloudprogrammingbackend.dto.LoginRequest;
import org.example.cloudprogrammingbackend.dto.RegistrationRequest;
import org.example.cloudprogrammingbackend.dto.TokenDto;
import org.example.cloudprogrammingbackend.service.CognitoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final CognitoService cognitoService;

    public AuthController(CognitoService cognitoService) {
        this.cognitoService = cognitoService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthStatusResponse> register(@RequestBody RegistrationRequest request) {
        cognitoService
                .signUp(request.email(), request.password());
        return ResponseEntity
                .ok(new AuthStatusResponse("registered"));
    }

    @PostMapping("/login")
    public ResponseEntity<TokenDto> login(@RequestBody LoginRequest request) {
        String token = cognitoService
                .login(request.email(), request.password());
        return ResponseEntity
                .ok(new TokenDto(token));
    }

    @PostMapping("/confirm")
    public ResponseEntity<AuthStatusResponse> confirm(@RequestBody AuthConfirmRequest request) {
        cognitoService
                .confirmSignUp(request.email(), request.code());
        return ResponseEntity
                .ok(new AuthStatusResponse("confirmed"));
    }
}