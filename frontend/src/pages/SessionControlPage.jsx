import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import Modal from '../components/ui/Modal.jsx';
import { useAppData } from '../context/AppContext.jsx';
import '../styles/session-control.scss';

function formatTime(value) {
  if (!value) return '—';

  return new Date(value).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(value) {
  if (!value) return '—';

  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatPauseDuration(startTime, endTime) {
  if (!startTime) return 'Длительность не указана';

  const start = new Date(startTime).getTime();
  const end = endTime ? new Date(endTime).getTime() : Date.now();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 'Длительность не указана';
  }

  const minutes = Math.max(0, Math.round((end - start) / 60000));

  if (!endTime) {
    return `Пауза идёт · ${minutes} мин`;
  }

  return `${minutes} мин`;
}

function getSudLabel(status) {
  if (status === 'BEFORE') return 'До сессии';
  if (status === 'PEAK') return 'Пиковая тревога';
  if (status === 'AFTER') return 'После сессии';

  return 'Во время сессии';
}

function getDifficultyValue(session) {
  const savedValue = Number(session?.difficultyLevel);

  if (Number.isFinite(savedValue) && savedValue >= 1 && savedValue <= 10) {
    return savedValue;
  }

  const difficulty = (session?.difficulty || '').toLowerCase();

  if (difficulty.includes('низ')) return 2;
  if (difficulty.includes('выс')) return 9;

  return 5;
}

function getDifficultyLabel(value) {
  if (value <= 3) return 'Низкая';
  if (value <= 7) return 'Средняя';

  return 'Высокая';
}

function getSessionStatus(session, activePause) {
  if (session.status === 'COMPLETED') {
    return 'Завершена';
  }

  if (activePause?.type === 'EMERGENCY') {
    return 'Безопасная сцена';
  }

  if (activePause?.type === 'NORMAL') {
    return 'Обычная пауза';
  }

  if (session.status === 'IN_PROGRESS') {
    return 'Идёт сессия';
  }

  return 'Не начата';
}

export default function SessionControlPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const {
    patients,
    sessions,
    updateSession,
    addSessionNote,
    addSudLevel,
    addSessionPause,
    endSessionPause,
    finishSession,
  } = useAppData();

  const session = sessions.find((item) => item.id === sessionId);
  const patient = patients.find(
    (item) => item.id === session?.patientId,
  );

  const [currentTime, setCurrentTime] = useState(Date.now());
  const [noteText, setNoteText] = useState('');
  const [sudValue, setSudValue] = useState(5);
  const [sudMessage, setSudMessage] = useState('');
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [sudAfter, setSudAfter] = useState(3);

  useEffect(() => {
    if (!session || session.status !== 'IN_PROGRESS') {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [session?.id, session?.status]);

  const activePause =
    session?.pauses?.find((pause) => !pause.endTime) || null;

  const isRunning = session?.status === 'IN_PROGRESS';
  const isEmergencyPause = activePause?.type === 'EMERGENCY';
  const isNormalPause = activePause?.type === 'NORMAL';

  const difficultyValue = getDifficultyValue(session);
  const difficultyLabel = getDifficultyLabel(difficultyValue);

  const elapsedSeconds = useMemo(() => {
    if (!session?.startTime) return 0;

    const start = new Date(session.startTime).getTime();
    const end = session.endTime
      ? new Date(session.endTime).getTime()
      : currentTime;

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return 0;
    }

    return Math.max(0, Math.floor((end - start) / 1000));
  }, [session?.startTime, session?.endTime, currentTime]);

  const activityItems = useMemo(() => {
    if (!session) return [];

    const notes = (session.notes || []).map((note) => ({
      id: `note-${note.id}`,
      time: note.createdAt,
      type: 'note',
      title: 'Заметка',
      description: note.text,
    }));

    const pauses = (session.pauses || []).map((pause) => ({
      id: `pause-${pause.id}`,
      time: pause.startTime,
      type: 'pause',
      title:
        pause.type === 'EMERGENCY'
          ? 'Экстренная пауза'
          : 'Обычная пауза',
      description: formatPauseDuration(pause.startTime, pause.endTime),
    }));

    const sudLevels = (session.sudLevels || []).map((level) => ({
      id: `sud-${level.id}`,
      time: level.time,
      type: 'sud',
      title: getSudLabel(level.status),
      description: `Оценка тревоги: ${level.value}/10`,
    }));

    return [...notes, ...pauses, ...sudLevels].sort(
      (first, second) =>
        new Date(second.time || 0) - new Date(first.time || 0),
    );
  }, [session]);

  if (!session) {
    return (
      <section className="session-not-found">
        <h1>Сессия не найдена</h1>
        <p>Возможно, сессия была удалена или ссылка устарела.</p>

        <Link className="button button--outline" to="/patients">
          К списку пациентов
        </Link>
      </section>
    );
  }

  const patientName =
    session.patientName || patient?.fullName || 'Пациент';

  const patientPath = session.patientId
    ? `/patients/${session.patientId}`
    : '/patients';

  const sessionNotes = [...(session.notes || [])].reverse();
  const recentSudLevels = [...(session.sudLevels || [])].reverse().slice(0, 4);

  function handleNormalPause() {
    if (!isRunning || isEmergencyPause) return;

    if (isNormalPause) {
      endSessionPause(session.id, activePause.id);
      return;
    }

    addSessionPause(session.id, 'NORMAL');
  }

  function handleEmergencyPause() {
    if (!isRunning) return;

    if (isEmergencyPause) {
      endSessionPause(session.id, activePause.id);
      return;
    }

    if (activePause) {
      endSessionPause(session.id, activePause.id);
    }

    addSessionPause(session.id, 'EMERGENCY');
  }

  function handleSaveSud(status) {
    if (!isRunning) return;

    addSudLevel(session.id, {
      value: sudValue,
      status,
    });

    setSudMessage(
      status === 'PEAK'
        ? `Пиковая оценка ${sudValue}/10 сохранена`
        : `Оценка ${sudValue}/10 сохранена`,
    );
  }

  function handleAddNote(event) {
    event.preventDefault();

    const trimmedText = noteText.trim();

    if (!trimmedText || !isRunning) return;

    addSessionNote(session.id, trimmedText);
    setNoteText('');
  }

  function handleDifficultyChange(event) {
    const value = Number(event.target.value);

    updateSession(session.id, {
      difficultyLevel: value,
      difficulty: getDifficultyLabel(value),
    });
  }

  function handleOpenFinishModal() {
    setSudAfter(session.sudAfter ?? 3);
    setIsFinishModalOpen(true);
  }

  function handleFinishSession() {
    if (activePause) {
      endSessionPause(session.id, activePause.id);
    }

    finishSession(session.id, Number(sudAfter));
    setIsFinishModalOpen(false);

    navigate(`/patients/${session.patientId}/reports`);
  }

  const statusText = getSessionStatus(session, activePause);

  return (
    <>
      <div className="session-page">
        <header className="session-page__header">
          <div>
            <Link className="session-back-link" to={patientPath}>
              ← Карточка пациента
            </Link>

            <h1>Управление сессией</h1>
            <p>
              Пациент: <strong>{patientName}</strong>
            </p>
          </div>

          <span
            className={`session-status ${
              isEmergencyPause
                ? 'session-status--emergency'
                : isNormalPause
                  ? 'session-status--paused'
                  : session.status === 'COMPLETED'
                    ? 'session-status--completed'
                    : ''
            }`}
          >
            {statusText}
          </span>
        </header>

        <section className="session-summary">
          <div>
            <span>VR-сцена</span>
            <strong>{session.scene || 'Сцена не выбрана'}</strong>
          </div>

          <div>
            <span>Прошло времени</span>
            <strong className="session-summary__timer">
              {formatDuration(elapsedSeconds)}
            </strong>
          </div>

          <div>
            <span>Сложность</span>
            <strong>{difficultyLabel}</strong>
          </div>

          <div>
            <span>SUD до сессии</span>
            <strong>{session.sudBefore ?? '—'}/10</strong>
          </div>
        </section>

        {session.status === 'COMPLETED' && (
          <div className="session-completed-banner">
            Сессия завершена. Итоговая оценка SUD:{' '}
            <strong>{session.sudAfter ?? '—'}/10</strong>
          </div>
        )}

        <div className="session-layout">
          <div className="session-main-column">
            <section
              className={`vr-preview ${
                isEmergencyPause ? 'vr-preview--safe' : ''
              } ${isNormalPause ? 'vr-preview--paused' : ''}`}
            >
              <div className="vr-preview__top">
                <span>ПРЕДПРОСМОТР СЦЕНЫ</span>
                <span className="vr-preview__connection">
                  Интерфейс VR-сессии
                </span>
              </div>

              <div className="vr-preview__content">
                <span className="vr-preview__eyebrow">
                  {isEmergencyPause
                    ? 'БЕЗОПАСНАЯ СРЕДА'
                    : isNormalPause
                      ? 'СЦЕНА НА ПАУЗЕ'
                      : 'ТЕКУЩАЯ СЦЕНА'}
                </span>

                <h2>
                  {isEmergencyPause
                    ? 'Спокойное место'
                    : session.scene || 'VR-сцена'}
                </h2>

                <p>
                  {isEmergencyPause
                    ? 'Пациент переведён в нейтральную расслабляющую сцену.'
                    : isNormalPause
                      ? 'Изображение сцены заморожено. Можно обсудить ощущения.'
                      : 'Предпросмотр сцены отображается здесь. Подключение VR-шлема выполняется отдельно.'}
                </p>
              </div>

              {isNormalPause && (
                <div className="vr-preview__overlay">
                  Обычная пауза · сцена заморожена
                </div>
              )}

              {isEmergencyPause && (
                <div className="vr-preview__overlay vr-preview__overlay--safe">
                  Экстренная пауза · безопасная сцена
                </div>
              )}
            </section>

            <section className="session-control-panel">
              <div className="session-section-heading">
                <div>
                  <h2>Управление сценой</h2>
                  <p>Изменения сложности сохраняются в сессии</p>
                </div>
              </div>

              <div className="session-pause-actions">
                <button
                  className={`button ${
                    isNormalPause
                      ? 'button--primary'
                      : 'session-button--normal'
                  }`}
                  type="button"
                  disabled={!isRunning || isEmergencyPause}
                  onClick={handleNormalPause}
                >
                  {isNormalPause ? 'Продолжить сессию' : 'Пауза'}
                </button>

                <button
                  className={`button ${
                    isEmergencyPause
                      ? 'button--primary'
                      : 'session-button--emergency'
                  }`}
                  type="button"
                  disabled={!isRunning}
                  onClick={handleEmergencyPause}
                >
                  {isEmergencyPause
                    ? 'Вернуться в сцену'
                    : 'Экстренная пауза'}
                </button>
              </div>

              <div className="session-difficulty">
                <div className="session-difficulty__heading">
                  <label htmlFor="session-difficulty">
                    Уровень сложности
                  </label>
                  <strong>
                    {difficultyLabel} · {difficultyValue}/10
                  </strong>
                </div>

                <input
                  id="session-difficulty"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={difficultyValue}
                  disabled={!isRunning}
                  onChange={handleDifficultyChange}
                />

                <div className="session-difficulty__labels">
                  <span>Низкая</span>
                  <span>Средняя</span>
                  <span>Высокая</span>
                </div>
              </div>
            </section>

            <section className="session-sud-panel">
              <div className="session-section-heading">
                <div>
                  <h2>Оценка тревоги SUD</h2>
                  <p>Зафиксируйте оценку во время сессии</p>
                </div>
              </div>

              <div className="session-sud-current">
                <label htmlFor="session-sud">
                  Текущая оценка
                  <strong>{sudValue}/10</strong>
                </label>

                <input
                  id="session-sud"
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={sudValue}
                  disabled={!isRunning}
                  onChange={(event) => {
                    setSudValue(Number(event.target.value));
                    setSudMessage('');
                  }}
                />
              </div>

              <div className="session-sud-actions">
                <button
                  className="button button--outline"
                  type="button"
                  disabled={!isRunning}
                  onClick={() => handleSaveSud('IN_PROCESS')}
                >
                  Сохранить оценку
                </button>

                <button
                  className="button button--outline"
                  type="button"
                  disabled={!isRunning}
                  onClick={() => handleSaveSud('PEAK')}
                >
                  Зафиксировать пик
                </button>
              </div>

              {sudMessage && (
                <p className="session-inline-success">{sudMessage}</p>
              )}

              {recentSudLevels.length > 0 && (
                <div className="session-sud-history">
                  {recentSudLevels.map((level, index) => (
                    <div
                      className="session-sud-history__item"
                      key={level.id || `${level.time}-${index}`}
                    >
                      <span>{getSudLabel(level.status)}</span>
                      <strong>{level.value}/10</strong>
                      <time>{formatTime(level.time)}</time>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="session-notes-panel">
              <div className="session-section-heading">
                <div>
                  <h2>Заметки сессии</h2>
                  <p>Добавляйте наблюдения во время работы</p>
                </div>
              </div>

              <form className="session-note-form" onSubmit={handleAddNote}>
                <textarea
                  value={noteText}
                  onChange={(event) => setNoteText(event.target.value)}
                  placeholder="Введите заметку..."
                  rows="4"
                  disabled={!isRunning}
                />

                <button
                  className="button button--primary"
                  type="submit"
                  disabled={!isRunning || !noteText.trim()}
                >
                  Добавить заметку
                </button>
              </form>

              <div className="session-saved-notes">
                <h3>Сохранённые заметки</h3>

                {sessionNotes.length > 0 ? (
                  <div className="session-saved-notes__list">
                    {sessionNotes.map((note) => (
                      <article
                        className="session-saved-note"
                        key={note.id}
                      >
                        <time>{formatTime(note.createdAt)}</time>
                        <p>{note.text}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="session-empty-text">
                    Пока нет сохранённых заметок.
                  </p>
                )}
              </div>
            </section>

            {session.status !== 'COMPLETED' && (
              <div className="session-finish-row">
                <button
                  className="button session-button--finish"
                  type="button"
                  disabled={!isRunning}
                  onClick={handleOpenFinishModal}
                >
                  Завершить сессию
                </button>
              </div>
            )}
          </div>

          <aside className="session-activity-panel">
            <div className="session-section-heading">
              <div>
                <h2>Ход сессии</h2>
                <p>{formatDate(session.startTime)}</p>
              </div>
            </div>

            <div className="session-activity-list">
              {activityItems.length > 0 ? (
                activityItems.map((item) => (
                  <article
                    className={`session-activity-item session-activity-item--${item.type}`}
                    key={item.id}
                  >
                    <span className="session-activity-item__dot" />

                    <div>
                      <div className="session-activity-item__heading">
                        <strong>{item.title}</strong>
                        <time>{formatTime(item.time)}</time>
                      </div>

                      <p>{item.description}</p>
                    </div>
                  </article>
                ))
              ) : (
                <p className="session-empty-text">
                  События и оценки появятся здесь во время сессии.
                </p>
              )}
            </div>

            <div className="session-pause-summary">
              <span>Всего пауз</span>
              <strong>{session.pauses?.length || 0}</strong>
            </div>
          </aside>
        </div>
      </div>

      <Modal
        open={isFinishModalOpen}
        onClose={() => setIsFinishModalOpen(false)}
        size="small"
      >
        <div className="session-finish-modal">
          <h2>Завершение сессии</h2>
          <p>Укажите итоговую оценку тревоги пациента по шкале SUD.</p>

          <label htmlFor="sud-after">
            SUD после сессии: <strong>{sudAfter}/10</strong>
          </label>

          <input
            id="sud-after"
            type="range"
            min="0"
            max="10"
            step="1"
            value={sudAfter}
            onChange={(event) => setSudAfter(Number(event.target.value))}
          />

          <div className="session-finish-modal__actions">
            <button
              className="button button--outline"
              type="button"
              onClick={() => setIsFinishModalOpen(false)}
            >
              Отмена
            </button>

            <button
              className="button button--primary"
              type="button"
              onClick={handleFinishSession}
            >
              Сохранить и завершить
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}