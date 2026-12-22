package com.example.app.session;

import com.example.app.session.dto.SessionDtos.*;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    @PostMapping
    public SessionReportResponse start(
            Authentication auth,
            @Valid @RequestBody StartSessionRequest req
    ) {
        return service.start(auth.getName(), req);
    }

    @GetMapping("/{id}")
    public SessionReportResponse getReport(
            Authentication auth,
            @PathVariable Long id
    ) {
        return service.getReport(auth.getName(), id);
    }

    @GetMapping("/client/{clientId}")
    public List<SessionReportResponse> listByClient(
            Authentication auth,
            @PathVariable Long clientId
    ) {
        return service.listByClient(auth.getName(), clientId);
    }

    @PostMapping("/{id}/settings")
    public SessionReportResponse updateSettings(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody UpdateDifficultyRequest req
    ) {
        return service.updateSettings(auth.getName(), id, req);
    }

    @PostMapping("/{id}/pauses")
    public PauseItem startPause(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody PauseRequest req
    ) {
        return service.startPause(auth.getName(), id, req);
    }

    @PatchMapping("/pauses/{pauseId}/resume")
    public PauseItem resumePause(
            Authentication auth,
            @PathVariable Long pauseId
    ) {
        return service.resumePause(auth.getName(), pauseId);
    }

    @PostMapping("/{id}/notes")
    public NoteItem addNote(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody AddNoteRequest req
    ) {
        return service.addNote(auth.getName(), id, req);
    }

    @PostMapping("/{id}/sud")
    public SudItem addSud(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody AddSudRequest req
    ) {
        return service.addSud(auth.getName(), id, req);
    }

    @PostMapping("/{id}/finish")
    public SessionReportResponse finish(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam(required = false) Integer sudAfter
    ) {
        return service.finish(auth.getName(), id, sudAfter);
    }
}