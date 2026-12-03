package com.example.app.client;

import com.example.app.client.dto.ClientDtos.*;
import com.example.app.user.User;
import com.example.app.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ClientService {

    private final ClientRepository clientRepo;
    private final UserRepository userRepo;

    public ClientService(ClientRepository clientRepo, UserRepository userRepo) {
        this.clientRepo = clientRepo;
        this.userRepo = userRepo;
    }

    public List<ClientResponse> listForTherapist(String email) {
        User u = getUser(email);
        return clientRepo.findByTherapistIdOrderByIdDesc(u.getId()).stream()
                .map(this::toDto)
                .toList();
    }

    public ClientResponse create(String email, CreateClientRequest req) {
        User u = getUser(email);
        Client c = new Client();
        c.setFullName(req.fullName());
        c.setGoalOfTherapy(req.goalOfTherapy());
        c.setStatus(ClientStatus.ACTIVE);
        c.setTherapist(u);
        clientRepo.save(c);
        return toDto(c);
    }

    public ClientResponse getById(String email, Long clientId) {
        User u = getUser(email);
        Client c = clientRepo.findByIdAndTherapistId(clientId, u.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пациент не найден"));
        return toDto(c);
    }

    private User getUser(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private ClientResponse toDto(Client c) {
        return new ClientResponse(c.getId(), c.getFullName(), c.getGoalOfTherapy(), c.getStatus());
    }
}