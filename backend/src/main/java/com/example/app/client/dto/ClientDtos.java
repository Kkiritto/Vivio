package com.example.app.client.dto;

import com.example.app.client.ClientStatus;
import jakarta.validation.constraints.NotBlank;

public class ClientDtos {

    public record CreateClientRequest(
            @NotBlank(message = "Укажите ФИО пациента") String fullName,
            String goalOfTherapy
    ) {}

    public record ClientResponse(
            Long id,
            String fullName,
            String goalOfTherapy,
            ClientStatus status
    ) {}
}