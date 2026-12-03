package com.example.app.client;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClientRepository extends JpaRepository<Client, Long> {

    // Найти всех пациентов конкретного психолога (по убыванию id, новые сверху)
    List<Client> findByTherapistIdOrderByIdDesc(Long therapistId);

    // Найти конкретного пациента, проверяя что он принадлежит именно этому психологу
    Optional<Client> findByIdAndTherapistId(Long id, Long therapistId);
}