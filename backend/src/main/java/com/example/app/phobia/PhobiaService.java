package com.example.app.phobia;

import com.example.app.client.Client;
import com.example.app.client.ClientRepository;
import com.example.app.phobia.dto.PhobiaDtos.*;
import com.example.app.user.User;
import com.example.app.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;

@Service
@Transactional
public class PhobiaService {

    private final PhobiaRepository phobiaRepo;
    private final ClientRepository clientRepo;
    private final UserRepository userRepo;

    public PhobiaService(
            PhobiaRepository phobiaRepo,
            ClientRepository clientRepo,
            UserRepository userRepo
    ) {
        this.phobiaRepo = phobiaRepo;
        this.clientRepo = clientRepo;
        this.userRepo = userRepo;
    }

    public List<PhobiaResponse> listByClient(
            String email,
            Long clientId
    ) {
        getOwnedClient(email, clientId);

        return phobiaRepo.findByClientIdOrderByStepOrderAsc(clientId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public PhobiaResponse create(
            String email,
            Long clientId,
            CreatePhobiaRequest req
    ) {
        Client client = getOwnedClient(email, clientId);

        Phobia phobia = new Phobia();
        phobia.setClient(client);
        phobia.setType(req.type());
        phobia.setStepOrder(req.stepOrder());
        phobia.setPreset(
                req.preset() != null ? req.preset() : new HashMap<>()
        );

        phobiaRepo.save(phobia);
        return toDto(phobia);
    }

    public void delete(String email, Long phobiaId) {
        Long therapistId = getTherapistId(email);

        Phobia phobia = phobiaRepo.findOwnedById(phobiaId, therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ступень иерархии не найдена"
                ));

        phobiaRepo.delete(phobia);
    }

    private Client getOwnedClient(String email, Long clientId) {
        Long therapistId = getTherapistId(email);

        return clientRepo.findByIdAndTherapistId(clientId, therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Пациент не найден"
                ));
    }

    private Long getTherapistId(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED
                ));

        return user.getId();
    }

    private PhobiaResponse toDto(Phobia phobia) {
        return new PhobiaResponse(
                phobia.getId(),
                phobia.getClient().getId(),
                phobia.getType(),
                phobia.getStepOrder(),
                phobia.getPreset()
        );
    }
}