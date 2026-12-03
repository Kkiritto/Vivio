package com.example.app.session;

import com.example.app.anxiety.*;
import com.example.app.client.*;
import com.example.app.note.*;
import com.example.app.pause.*;
import com.example.app.session.dto.SessionDtos.*;
import com.example.app.setting.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@Service
public class SessionService {

    private final SessionRepository sessionRepo;
    private final ClientRepository clientRepo;
    private final SettingsRepository settingsRepo;
    private final SessionPauseRepository pauseRepo;
    private final NoteRepository noteRepo;
    private final AnxietyLevelRepository anxietyRepo;

    public SessionService(SessionRepository sessionRepo, ClientRepository clientRepo,
                          SettingsRepository settingsRepo, SessionPauseRepository pauseRepo,
                          NoteRepository noteRepo, AnxietyLevelRepository anxietyRepo) {
        this.sessionRepo = sessionRepo;
        this.clientRepo = clientRepo;
        this.settingsRepo = settingsRepo;
        this.pauseRepo = pauseRepo;
        this.noteRepo = noteRepo;
        this.anxietyRepo = anxietyRepo;
    }

    public SessionReportResponse start(StartSessionRequest req) {
        Client client = clientRepo.findById(req.clientId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пациент не найден"));

        Session s = new Session();
        s.setClient(client);
        sessionRepo.save(s);

        Settings st = new Settings();
        st.setSession(s);
        st.setSceneId(req.sceneId());
        st.setDifficulty(req.difficulty());
        st.setSettings(req.settings() != null ? req.settings() : new HashMap<>());
        settingsRepo.save(st);

        if (req.sudBefore() != null) {
            AnxietyLevel a = new AnxietyLevel();
            a.setSession(s);
            a.setSetting(st);
            a.setValue(req.sudBefore());
            a.setStatus(SudType.BEFORE);
            anxietyRepo.save(a);
        }

        return getReport(s.getId());
    }

    public SessionReportResponse updateSettings(Long sessionId, UpdateDifficultyRequest req) {
        Session s = getSession(sessionId);
        Settings st = new Settings();
        st.setSession(s);
        st.setSceneId(req.sceneId());
        st.setDifficulty(req.difficulty());
        st.setSettings(req.settings() != null ? req.settings() : new HashMap<>());
        settingsRepo.save(st);
        return getReport(sessionId);
    }

    public PauseItem startPause(Long sessionId, PauseRequest req) {
        Session s = getSession(sessionId);
        SessionPause p = new SessionPause();
        p.setSession(s);
        p.setType(req.type());
        pauseRepo.save(p);
        return new PauseItem(p.getId(), p.getType(), p.getStartTime(), p.getEndTime());
    }

    public PauseItem resumePause(Long pauseId) {
        SessionPause p = pauseRepo.findById(pauseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пауза не найдена"));
        p.setEndTime(LocalDateTime.now());
        pauseRepo.save(p);
        return new PauseItem(p.getId(), p.getType(), p.getStartTime(), p.getEndTime());
    }

    public NoteItem addNote(Long sessionId, AddNoteRequest req) {
        Session s = getSession(sessionId);
        Note n = new Note();
        n.setSession(s);
        n.setNote(req.note());
        noteRepo.save(n);
        return new NoteItem(n.getId(), n.getNote(), n.getCreatedAt());
    }

    public SudItem addSud(Long sessionId, AddSudRequest req) {
        Session s = getSession(sessionId);
        AnxietyLevel a = new AnxietyLevel();
        a.setSession(s);
        a.setValue(req.value());
        a.setStatus(req.status());
        anxietyRepo.save(a);
        return new SudItem(a.getId(), a.getValue(), a.getStatus(), a.getTime());
    }

    public SessionReportResponse finish(Long sessionId, Integer sudAfter) {
        Session s = getSession(sessionId);
        s.setEndTime(LocalDateTime.now());
        sessionRepo.save(s);

        if (sudAfter != null) {
            AnxietyLevel a = new AnxietyLevel();
            a.setSession(s);
            a.setValue(sudAfter);
            a.setStatus(SudType.AFTER);
            anxietyRepo.save(a);
        }
        return getReport(sessionId);
    }

    public SessionReportResponse getReport(Long sessionId) {
        Session s = getSession(sessionId);
        LocalDateTime end = s.getEndTime() != null ? s.getEndTime() : LocalDateTime.now();
        long durationSec = Math.max(0, Duration.between(s.getStartTime(), end).getSeconds());

        var settings = settingsRepo.findBySessionIdOrderByIdAsc(sessionId).stream()
                .map(x -> new SettingItem(x.getId(), x.getSceneId(), x.getDifficulty(), x.getSettings()))
                .toList();
        var pauses = pauseRepo.findBySessionIdOrderByStartTimeAsc(sessionId).stream()
                .map(x -> new PauseItem(x.getId(), x.getType(), x.getStartTime(), x.getEndTime()))
                .toList();
        var suds = anxietyRepo.findBySessionIdOrderByTimeAsc(sessionId).stream()
                .map(x -> new SudItem(x.getId(), x.getValue(), x.getStatus(), x.getTime()))
                .toList();
        var notes = noteRepo.findBySessionIdOrderByCreatedAtAsc(sessionId).stream()
                .map(x -> new NoteItem(x.getId(), x.getNote(), x.getCreatedAt()))
                .toList();

        return new SessionReportResponse(
                s.getId(), s.getClient().getId(), s.getStartTime(), s.getEndTime(),
                durationSec, settings, pauses, suds, notes
        );
    }

    public List<SessionReportResponse> listByClient(Long clientId) {
        return sessionRepo.findByClientIdOrderByStartTimeDesc(clientId).stream()
                .map(s -> getReport(s.getId()))
                .toList();
    }

    private Session getSession(Long id) {
        return sessionRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Сессия не найдена"));
    }
}