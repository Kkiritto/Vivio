package com.example.app.phobia;

import com.example.app.phobia.dto.PhobiaDtos.*;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients/{clientId}/phobias")
public class PhobiaController {

    private final PhobiaService service;

    public PhobiaController(PhobiaService service) {
        this.service = service;
    }

    @GetMapping
    public List<PhobiaResponse> list(
            Authentication auth,
            @PathVariable Long clientId
    ) {
        return service.listByClient(auth.getName(), clientId);
    }

    @PostMapping
    public PhobiaResponse create(
            Authentication auth,
            @PathVariable Long clientId,
            @Valid @RequestBody CreatePhobiaRequest req
    ) {
        return service.create(auth.getName(), clientId, req);
    }

    @DeleteMapping("/{phobiaId}")
    public void delete(
            Authentication auth,
            @PathVariable Long phobiaId
    ) {
        service.delete(auth.getName(), phobiaId);
    }
}