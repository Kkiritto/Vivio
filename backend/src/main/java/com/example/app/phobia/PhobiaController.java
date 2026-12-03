package com.example.app.phobia;

import com.example.app.phobia.dto.PhobiaDtos.*;
import jakarta.validation.Valid;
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
    public List<PhobiaResponse> list(@PathVariable Long clientId) {
        return service.listByClient(clientId);
    }

    @PostMapping
    public PhobiaResponse create(@PathVariable Long clientId, @Valid @RequestBody CreatePhobiaRequest req) {
        return service.create(clientId, req);
    }

    @DeleteMapping("/{phobiaId}")
    public void delete(@PathVariable Long phobiaId) {
        service.delete(phobiaId);
    }
}