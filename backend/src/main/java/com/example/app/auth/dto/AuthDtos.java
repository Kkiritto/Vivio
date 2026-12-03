package com.example.app.auth.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {
    public record RegisterRequest(
            @NotBlank(message = "Введите email")
            @Email(message = "Некорректный формат email")
            String email,

            @NotBlank(message = "Введите пароль")
            @Size(min = 6, message = "Пароль должен быть не менее 6 символов")
            String password
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Введите email")
            @Email(message = "Некорректный формат email")
            String email,

            @NotBlank(message = "Введите пароль")
            String password
    ) {}

    public record AuthResponse(String token, Long id, String email) {}
}