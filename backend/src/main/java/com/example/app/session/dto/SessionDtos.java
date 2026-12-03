package com.example.app.session.dto;

import com.example.app.anxiety.SudType;
import com.example.app.pause.PauseType;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class SessionDtos {

    public record StartSessionRequest(
            @NotNull Long clientId,
            @NotBlank String sceneId,
            @NotNull @Min(1) @Max(10) Integer difficulty,
            Map<String, Object> settings,
            @Min(0) @Max(10) Integer sudBefore
    ) {}

    public record UpdateDifficultyRequest(
            @NotBlank String sceneId,
            @NotNull @Min(1) @Max(10) Integer difficulty,
            Map<String, Object> settings
    ) {}

    public record PauseRequest(@NotNull PauseType type) {}

    public record AddNoteRequest(@NotBlank String note) {}

    public record AddSudRequest(
            @NotNull @Min(0) @Max(10) Integer value,
            @NotNull SudType status
    ) {}

    public record NoteItem(Long id, String note, LocalDateTime createdAt) {}
    public record PauseItem(Long id, PauseType type, LocalDateTime startTime, LocalDateTime endTime) {}
    public record SudItem(Long id, Integer value, SudType status, LocalDateTime time) {}
    public record SettingItem(Long id, String sceneId, Integer difficulty, Map<String, Object> settings) {}

    public record SessionReportResponse(
            Long id,
            Long clientId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            long durationSeconds,
            List<SettingItem> settingsHistory,
            List<PauseItem> pauses,
            List<SudItem> anxietyLevels,
            List<NoteItem> notes
    ) {}
}