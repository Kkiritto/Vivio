package com.example.app.phobia;

import com.example.app.client.Client;
import com.example.app.client.ClientRepository;
import com.example.app.phobia.dto.PhobiaDtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;

@Service
public class PhobiaService {

    private final PhobiaRepository phobiaRepo;
    private final ClientRepository clientRepo;

    public PhobiaService(PhobiaRepository phobiaRepo, ClientRepository clientRepo) {
        this.phobiaRepo = phobiaRepo;
        this.clientRepo = clientRepo;
    }

    public List<PhobiaResponse> listByClient(Long clientId) {
        return phobiaRepo.findByClientIdOrderByStepOrderAsc(clientId).stream()
                .map(this::toDto)
                .toList();
    }

    public PhobiaResponse create(Long clientId, CreatePhobiaRequest req) {
        Client client = clientRepo.findById(clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пациент не найден"));
        Phobia p = new Phobia();
        p.setClient(client);
        p.setType(req.type());
        p.setStepOrder(req.stepOrder());
        p.setPreset(req.preset() != null ? req.preset() : new HashMap<>());
        phobiaRepo.save(p);
        return toDto(p);
    }

    public void delete(Long phobiaId) {
        phobiaRepo.deleteById(phobiaId);
    }

    private PhobiaResponse toDto(Phobia p) {
        return new PhobiaResponse(p.getId(), p.getClient().getId(), p.getType(), p.getStepOrder(), p.getPreset());
    }
}