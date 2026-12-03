package com.example.app.client;

import com.example.app.client.dto.ClientDtos.*;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientService service;

    public ClientController(ClientService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClientResponse> list(Authentication auth) {
        return service.listForTherapist(auth.getName());
    }

    @PostMapping
    public ClientResponse create(Authentication auth, @Valid @RequestBody CreateClientRequest req) {
        return service.create(auth.getName(), req);
    }

    @GetMapping("/{id}")
    public ClientResponse getById(Authentication auth, @PathVariable Long id) {
        return service.getById(auth.getName(), id);
    }
}