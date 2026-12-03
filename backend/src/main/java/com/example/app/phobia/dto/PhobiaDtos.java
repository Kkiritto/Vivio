package com.example.app.phobia.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.Map;

public class PhobiaDtos {
    public record CreatePhobiaRequest(
            @NotBlank String type,
            @NotNull Integer stepOrder,
            Map<String, Object> preset
    ) {}

    public record PhobiaResponse(
            Long id,
            Long clientId,
            String type,
            Integer stepOrder,
            Map<String, Object> preset
    ) {}
}