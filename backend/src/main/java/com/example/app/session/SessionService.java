package com.example.app.session;

import com.example.app.anxiety.AnxietyLevel;
import com.example.app.anxiety.AnxietyLevelRepository;
import com.example.app.anxiety.SudType;
import com.example.app.client.Client;
import com.example.app.client.ClientRepository;
import com.example.app.note.Note;
import com.example.app.note.NoteRepository;
import com.example.app.pause.PauseType;
import com.example.app.pause.SessionPause;
import com.example.app.pause.SessionPauseRepository;
import com.example.app.session.dto.SessionDtos.*;
import com.example.app.setting.Settings;
import com.example.app.setting.SettingsRepository;
import com.example.app.user.User;
import com.example.app.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@Service
@Transactional
public class SessionService {

    private final SessionRepository sessionRepo;
    private final ClientRepository clientRepo;
    private final SettingsRepository settingsRepo;
    private final SessionPauseRepository pauseRepo;
    private final NoteRepository noteRepo;
    private final AnxietyLevelRepository anxietyRepo;
    private final UserRepository userRepo;

    public SessionService(
            SessionRepository sessionRepo,
            ClientRepository clientRepo,
            SettingsRepository settingsRepo,
            SessionPauseRepository pauseRepo,
            NoteRepository noteRepo,
            AnxietyLevelRepository anxietyRepo,
            UserRepository userRepo
    ) {
        this.sessionRepo = sessionRepo;
        this.clientRepo = clientRepo;
        this.settingsRepo = settingsRepo;
        this.pauseRepo = pauseRepo;
        this.noteRepo = noteRepo;
        this.anxietyRepo = anxietyRepo;
        this.userRepo = userRepo;
    }

    public SessionReportResponse start(String email, StartSessionRequest req) {
        Long therapistId = getTherapistId(email);

        Client client = clientRepo
                .findByIdAndTherapistId(req.clientId(), therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Пациент не найден"
                ));

        Session session = new Session();
        session.setClient(client);
        sessionRepo.save(session);

        Settings setting = new Settings();
        setting.setSession(session);
        setting.setSceneId(req.sceneId());
        setting.setDifficulty(req.difficulty());
        setting.setSettings(
                req.settings() != null ? req.settings() : new HashMap<>()
        );
        settingsRepo.save(setting);

        if (req.sudBefore() != null) {
            AnxietyLevel level = new AnxietyLevel();
            level.setSession(session);
            level.setSetting(setting);
            level.setValue(req.sudBefore());
            level.setStatus(SudType.BEFORE);
            anxietyRepo.save(level);
        }

        return toReport(session);
    }

    public SessionReportResponse getReport(String email, Long sessionId) {
        Session session = getOwnedSession(email, sessionId);
        return toReport(session);
    }

    public List<SessionReportResponse> listByClient(
            String email,
            Long clientId
    ) {
        Long therapistId = getTherapistId(email);

        clientRepo.findByIdAndTherapistId(clientId, therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Пациент не найден"
                ));

        return sessionRepo.findByClientIdOrderByStartTimeDesc(clientId)
                .stream()
                .map(this::toReport)
                .toList();
    }

    public SessionReportResponse updateSettings(
            String email,
            Long sessionId,
            UpdateDifficultyRequest req
    ) {
        Session session = getOwnedSession(email, sessionId);
        ensureSessionIsActive(session);

        Settings setting = new Settings();
        setting.setSession(session);
        setting.setSceneId(req.sceneId());
        setting.setDifficulty(req.difficulty());
        setting.setSettings(
                req.settings() != null ? req.settings() : new HashMap<>()
        );
        settingsRepo.save(setting);

        return toReport(session);
    }

    public PauseItem startPause(
            String email,
            Long sessionId,
            PauseRequest req
    ) {
        Session session = getOwnedSession(email, sessionId);
        ensureSessionIsActive(session);

        SessionPause pause = new SessionPause();
        pause.setSession(session);
        pause.setType(req.type());
        pauseRepo.save(pause);

        return toPauseItem(pause);
    }

    public PauseItem resumePause(String email, Long pauseId) {
        Long therapistId = getTherapistId(email);

        SessionPause pause = pauseRepo.findOwnedById(pauseId, therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Пауза не найдена"
                ));

        if (pause.getEndTime() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Эта пауза уже завершена"
            );
        }

        pause.setEndTime(LocalDateTime.now());
        return toPauseItem(pause);
    }

    public NoteItem addNote(
            String email,
            Long sessionId,
            AddNoteRequest req
    ) {
        Session session = getOwnedSession(email, sessionId);

        Note note = new Note();
        note.setSession(session);
        note.setNote(req.note());
        noteRepo.save(note);

        return new NoteItem(note.getId(), note.getNote(), note.getCreatedAt());
    }

    public SudItem addSud(
            String email,
            Long sessionId,
            AddSudRequest req
    ) {
        Session session = getOwnedSession(email, sessionId);

        AnxietyLevel level = new AnxietyLevel();
        level.setSession(session);
        level.setValue(req.value());
        level.setStatus(req.status());
        anxietyRepo.save(level);

        return new SudItem(
                level.getId(),
                level.getValue(),
                level.getStatus(),
                level.getTime()
        );
    }

    public SessionReportResponse finish(
            String email,
            Long sessionId,
            Integer sudAfter
    ) {
        Session session = getOwnedSession(email, sessionId);

        if (session.getEndTime() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Сессия уже завершена"
            );
        }

        if (sudAfter != null && (sudAfter < 0 || sudAfter > 10)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "SUD должен быть от 0 до 10"
            );
        }

        session.setEndTime(LocalDateTime.now());

        if (sudAfter != null) {
            AnxietyLevel level = new AnxietyLevel();
            level.setSession(session);
            level.setValue(sudAfter);
            level.setStatus(SudType.AFTER);
            anxietyRepo.save(level);
        }

        return toReport(session);
    }

    private SessionReportResponse toReport(Session session) {
        Long sessionId = session.getId();

        LocalDateTime endTime = session.getEndTime() != null
                ? session.getEndTime()
                : LocalDateTime.now();

        long durationSeconds = Math.max(
                0,
                Duration.between(session.getStartTime(), endTime).getSeconds()
        );

        List<SettingItem> settings = settingsRepo
                .findBySessionIdOrderByIdAsc(sessionId)
                .stream()
                .map(setting -> new SettingItem(
                        setting.getId(),
                        setting.getSceneId(),
                        setting.getDifficulty(),
                        setting.getSettings()
                ))
                .toList();

        List<PauseItem> pauses = pauseRepo
                .findBySessionIdOrderByStartTimeAsc(sessionId)
                .stream()
                .map(this::toPauseItem)
                .toList();

        List<SudItem> anxietyLevels = anxietyRepo
                .findBySessionIdOrderByTimeAsc(sessionId)
                .stream()
                .map(level -> new SudItem(
                        level.getId(),
                        level.getValue(),
                        level.getStatus(),
                        level.getTime()
                ))
                .toList();

        List<NoteItem> notes = noteRepo
                .findBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream()
                .map(note -> new NoteItem(
                        note.getId(),
                        note.getNote(),
                        note.getCreatedAt()
                ))
                .toList();

        return new SessionReportResponse(
                session.getId(),
                session.getClient().getId(),
                session.getStartTime(),
                session.getEndTime(),
                durationSeconds,
                settings,
                pauses,
                anxietyLevels,
                notes
        );
    }

    private PauseItem toPauseItem(SessionPause pause) {
        return new PauseItem(
                pause.getId(),
                pause.getType(),
                pause.getStartTime(),
                pause.getEndTime()
        );
    }

    private Session getOwnedSession(String email, Long sessionId) {
        Long therapistId = getTherapistId(email);

        return sessionRepo.findOwnedById(sessionId, therapistId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Сессия не найдена"
                ));
    }

    private Long getTherapistId(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED
                ));

        return user.getId();
    }

    private void ensureSessionIsActive(Session session) {
        if (session.getEndTime() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Нельзя изменить завершённую сессию"
            );
        }
    }
}