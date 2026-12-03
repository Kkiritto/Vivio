package com.example.app.session;

import com.example.app.session.dto.SessionDtos.*;
import jakarta.validation.Valid;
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
    public SessionReportResponse start(@Valid @RequestBody StartSessionRequest req) {
        return service.start(req);
    }

    @GetMapping("/{id}")
    public SessionReportResponse getReport(@PathVariable Long id) {
        return service.getReport(id);
    }

    @GetMapping("/client/{clientId}")
    public List<SessionReportResponse> listByClient(@PathVariable Long clientId) {
        return service.listByClient(clientId);
    }

    @PostMapping("/{id}/settings")
    public SessionReportResponse updateSettings(@PathVariable Long id,
                                                @Valid @RequestBody UpdateDifficultyRequest req) {
        return service.updateSettings(id, req);
    }

    @PostMapping("/{id}/pauses")
    public PauseItem startPause(@PathVariable Long id, @Valid @RequestBody PauseRequest req) {
        return service.startPause(id, req);
    }

    @PatchMapping("/pauses/{pauseId}/resume")
    public PauseItem resumePause(@PathVariable Long pauseId) {
        return service.resumePause(pauseId);
    }

    @PostMapping("/{id}/notes")
    public NoteItem addNote(@PathVariable Long id, @Valid @RequestBody AddNoteRequest req) {
        return service.addNote(id, req);
    }

    @PostMapping("/{id}/sud")
    public SudItem addSud(@PathVariable Long id, @Valid @RequestBody AddSudRequest req) {
        return service.addSud(id, req);
    }

    @PostMapping("/{id}/finish")
    public SessionReportResponse finish(@PathVariable Long id,
                                        @RequestParam(required = false) Integer sudAfter) {
        return service.finish(id, sudAfter);
    }
}