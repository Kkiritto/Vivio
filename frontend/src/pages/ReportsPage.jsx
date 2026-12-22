import { useMemo, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { useAppData } from '../context/AppContext.jsx';
import '../styles/clinical-pages.scss';

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatShortDate(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
  });
}

function formatTime(value) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDurationMinutes(session) {
  if (Number(session.durationMinutes) > 0) {
    return Number(session.durationMinutes);
  }

  if (!session.startTime || !session.endTime) {
    return 0;
  }

  const start = new Date(session.startTime).getTime();
  const end = new Date(session.endTime).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 0;
  }

  return Math.max(0, Math.round((end - start) / 60000));
}

function getPauseMinutes(pause) {
  if (!pause.startTime || !pause.endTime) return 0;

  const start = new Date(pause.startTime).getTime();
  const end = new Date(pause.endTime).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 0;
  }

  return Math.max(0, Math.round((end - start) / 60000));
}

function getSessionComment(session) {
  return session.notes?.[0]?.text || 'Комментарий отсутствует';
}

function getSudPoints(session) {
  const points = (session.sudLevels || [])
    .filter(
      (level) =>
        level.value !== null &&
        level.value !== undefined &&
        level.value !== '' &&
        Number.isFinite(Number(level.value)),
    )
    .map((level, index) => ({
      id: level.id || `point-${index}`,
      value: Math.min(10, Math.max(0, Number(level.value))),
      status: level.status || 'IN_PROCESS',
      time: level.time || '',
    }));

  const hasBeforePoint = points.some((point) => point.status === 'BEFORE');
  const hasAfterPoint = points.some((point) => point.status === 'AFTER');

  if (
    session.sudBefore !== null &&
    session.sudBefore !== undefined &&
    !hasBeforePoint &&
    Number.isFinite(Number(session.sudBefore))
  ) {
    points.push({
      id: 'fallback-before',
      value: Math.min(10, Math.max(0, Number(session.sudBefore))),
      status: 'BEFORE',
      time: session.startTime || '',
    });
  }

  if (
    session.sudAfter !== null &&
    session.sudAfter !== undefined &&
    !hasAfterPoint &&
    Number.isFinite(Number(session.sudAfter))
  ) {
    points.push({
      id: 'fallback-after',
      value: Math.min(10, Math.max(0, Number(session.sudAfter))),
      status: 'AFTER',
      time: session.endTime || '',
    });
  }

  return points.sort((first, second) => {
    const firstTime = first.time ? new Date(first.time).getTime() : 0;
    const secondTime = second.time ? new Date(second.time).getTime() : 0;

    if (!Number.isFinite(firstTime) || !Number.isFinite(secondTime)) {
      return 0;
    }

    return firstTime - secondTime;
  });
}

function getSudStatusLabel(status) {
  if (status === 'BEFORE') return 'До сессии';
  if (status === 'PEAK') return 'Пик';
  if (status === 'AFTER') return 'После сессии';

  return 'Во время';
}

function SudSessionChart({ session }) {
  if (!session) {
    return (
      <div className="clinical-empty clinical-empty--compact">
        Выберите завершённую сессию, чтобы увидеть график.
      </div>
    );
  }

  const points = getSudPoints(session);

  if (points.length === 0) {
    return (
      <div className="clinical-empty clinical-empty--compact">
        Для этой сессии пока нет оценок SUD.
      </div>
    );
  }

  const chartWidth = 620;
  const chartHeight = 250;
  const chartLeft = 48;
  const chartRight = 590;
  const chartTop = 30;
  const chartBottom = 205;

  const chartPoints = points.map((point, index) => {
    const x =
      points.length === 1
        ? (chartLeft + chartRight) / 2
        : chartLeft +
          (index * (chartRight - chartLeft)) / (points.length - 1);

    const y =
      chartBottom - (point.value / 10) * (chartBottom - chartTop);

    return {
      ...point,
      x,
      y,
    };
  });

  const polyline = chartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(' ');

  return (
    <div className="clinical-chart">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label="График уровня тревоги SUD за сессию"
      >
        {[0, 5, 10].map((value) => {
          const y =
            chartBottom - (value / 10) * (chartBottom - chartTop);

          return (
            <g key={value}>
              <line
                x1={chartLeft}
                y1={y}
                x2={chartRight}
                y2={y}
                className="chart-grid-line"
              />
              <text x="20" y={y + 4} className="chart-axis-label">
                {value}
              </text>
            </g>
          );
        })}

        {chartPoints.length > 1 && (
          <polyline
            points={polyline}
            className="chart-main-line"
            fill="none"
          />
        )}

        {chartPoints.map((point, index) => (
          <g key={point.id || index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              className="chart-main-point"
            />
            <text
              x={point.x}
              y={point.y - 11}
              textAnchor="middle"
              className="chart-point-value"
            >
              {point.value}
            </text>
            <text
              x={point.x}
              y="229"
              textAnchor="middle"
              className="chart-point-label"
            >
              {getSudStatusLabel(point.status)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function SessionComparisonChart({ sessions }) {
  const chartWidth = 620;
  const chartHeight = 245;
  const chartLeft = 52;
  const chartRight = 590;
  const chartTop = 28;
  const chartBottom = 190;

  if (sessions.length === 0) {
    return (
      <div className="clinical-empty clinical-empty--compact">
        Для сравнения пока недостаточно завершённых сессий.
      </div>
    );
  }

  const xForIndex = (index) =>
    sessions.length === 1
      ? (chartLeft + chartRight) / 2
      : chartLeft +
        (index * (chartRight - chartLeft)) / (sessions.length - 1);

  const yForValue = (value) =>
    chartBottom - (Number(value) / 10) * (chartBottom - chartTop);

  const beforePoints = sessions
    .map((session, index) => ({
      x: xForIndex(index),
      y: yForValue(session.sudBefore),
      value: Number(session.sudBefore),
      session,
    }))
    .filter((point) => Number.isFinite(point.value));

  const afterPoints = sessions
    .map((session, index) => ({
      x: xForIndex(index),
      y: yForValue(session.sudAfter),
      value: Number(session.sudAfter),
      session,
    }))
    .filter((point) => Number.isFinite(point.value));

  const beforeLine = beforePoints
    .map((point) => `${point.x},${point.y}`)
    .join(' ');

  const afterLine = afterPoints
    .map((point) => `${point.x},${point.y}`)
    .join(' ');

  return (
    <>
      <div className="chart-legend">
        <span>
          <i className="chart-legend__dot chart-legend__dot--before" />
          До сессии
        </span>
        <span>
          <i className="chart-legend__dot chart-legend__dot--after" />
          После сессии
        </span>
      </div>

      <div className="clinical-chart">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Сравнение SUD до и после нескольких сессий"
        >
          {[0, 5, 10].map((value) => {
            const y = yForValue(value);

            return (
              <g key={value}>
                <line
                  x1={chartLeft}
                  y1={y}
                  x2={chartRight}
                  y2={y}
                  className="chart-grid-line"
                />
                <text x="20" y={y + 4} className="chart-axis-label">
                  {value}
                </text>
              </g>
            );
          })}

          {beforePoints.length > 1 && (
            <polyline
              points={beforeLine}
              className="chart-before-line"
              fill="none"
            />
          )}

          {afterPoints.length > 1 && (
            <polyline
              points={afterLine}
              className="chart-after-line"
              fill="none"
            />
          )}

          {sessions.map((session, index) => (
            <text
              key={`date-${session.id}`}
              x={xForIndex(index)}
              y="222"
              textAnchor="middle"
              className="chart-point-label"
            >
              {formatShortDate(session.startTime)}
            </text>
          ))}

          {beforePoints.map((point) => (
            <circle
              key={`before-${point.session.id}`}
              cx={point.x}
              cy={point.y}
              r="4"
              className="chart-before-point"
            />
          ))}

          {afterPoints.map((point) => (
            <circle
              key={`after-${point.session.id}`}
              cx={point.x}
              cy={point.y}
              r="4"
              className="chart-after-point"
            />
          ))}
        </svg>
      </div>
    </>
  );
}

export default function ReportsPage() {
  const { patientId } = useParams();
  const { patients, sessions } = useAppData();
  const [selectedSessionId, setSelectedSessionId] = useState('');

  const patient = patients.find((item) => item.id === patientId);

  const completedSessions = useMemo(
    () =>
      sessions
        .filter(
          (session) =>
            session.patientId === patientId &&
            session.status === 'COMPLETED',
        )
        .sort(
          (first, second) =>
            new Date(second.startTime).getTime() -
            new Date(first.startTime).getTime(),
        ),
    [sessions, patientId],
  );

  const selectedSession =
    completedSessions.find((session) => session.id === selectedSessionId) ||
    completedSessions[0] ||
    null;

  const chronologicalSessions = [...completedSessions].reverse();

  if (!patient) {
    return (
      <section className="clinical-empty">
        <h1>Пациент не найден</h1>
        <Link className="button button--outline" to="/patients">
          К списку пациентов
        </Link>
      </section>
    );
  }

  const selectedPoints = selectedSession
    ? getSudPoints(selectedSession)
    : [];

  const peakPoint = selectedPoints.find((point) => point.status === 'PEAK');
  const pauseCount = selectedSession?.pauses?.length || 0;
  const pauseMinutes = (selectedSession?.pauses || []).reduce(
    (total, pause) => total + getPauseMinutes(pause),
    0,
  );

  return (
    <div className="clinical-page">
      <div className="clinical-breadcrumb">
        <Link to={`/patients/${patient.id}`}>
          <ChevronLeft size={16} />
          Карточка пациента
        </Link>
      </div>

      <section className="clinical-card">
        <div className="clinical-page-heading">
          <div>
            <h1>Итоги сессий</h1>
            <p>
              {patient.fullName} · {patient.goal || 'Цель терапии не указана'}
            </p>
          </div>
        </div>

        {selectedSession ? (
          <>
            <div className="report-summary-strip">
              <div>
                <span>Сессия завершена</span>
                <strong>
                  {getDurationMinutes(selectedSession)} минут
                </strong>
                <small>
                  {selectedSession.notes?.length || 0} заметок · {pauseCount}{' '}
                  пауз
                </small>
              </div>

              <div>
                <span>Тревога до</span>
                <strong>{selectedSession.sudBefore ?? '—'}/10</strong>
              </div>

              <div>
                <span>Пик тревоги</span>
                <strong>{peakPoint ? `${peakPoint.value}/10` : '—'}</strong>
              </div>

              <div>
                <span>Тревога после</span>
                <strong>{selectedSession.sudAfter ?? '—'}/10</strong>
              </div>
            </div>

            <div className="report-session-details">
              <div>
                <span>Дата</span>
                <strong>{formatDate(selectedSession.startTime)}</strong>
              </div>

              <div>
                <span>VR-сцена</span>
                <strong>{selectedSession.scene || '—'}</strong>
              </div>

              <div>
                <span>Сложность</span>
                <strong>{selectedSession.difficulty || '—'}</strong>
              </div>

              <div>
                <span>Паузы</span>
                <strong>
                  {pauseCount} · {pauseMinutes} мин
                </strong>
              </div>
            </div>

            <div className="report-charts-grid">
              <section className="report-chart-card">
                <div className="clinical-section-heading">
                  <div>
                    <h2>Динамика тревоги</h2>
                    <p>Оценки SUD по выбранной сессии</p>
                  </div>

                  <select
                    className="form-control report-session-select"
                    value={selectedSession.id}
                    onChange={(event) =>
                      setSelectedSessionId(event.target.value)
                    }
                    aria-label="Выбрать сессию"
                  >
                    {completedSessions.map((session) => (
                      <option value={session.id} key={session.id}>
                        {formatDate(session.startTime)} · {session.scene}
                      </option>
                    ))}
                  </select>
                </div>

                <SudSessionChart session={selectedSession} />
              </section>

              <section className="report-chart-card">
                <div className="clinical-section-heading">
                  <div>
                    <h2>Сравнение сессий</h2>
                    <p>Оценки SUD до и после сессий</p>
                  </div>
                </div>

                <SessionComparisonChart sessions={chronologicalSessions} />
              </section>
            </div>

            <section className="report-notes-card">
              <div className="clinical-section-heading">
                <div>
                  <h2>Заметки по выбранной сессии</h2>
                  <p>
                    {formatDate(selectedSession.startTime)} ·{' '}
                    {selectedSession.scene}
                  </p>
                </div>
              </div>

              {selectedSession.notes?.length > 0 ? (
                <div className="report-notes-list">
                  {selectedSession.notes.map((note) => (
                    <article className="report-note" key={note.id}>
                      <time>{formatTime(note.createdAt)}</time>
                      <p>{note.text}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="clinical-muted-text">
                  Для этой сессии заметок нет.
                </p>
              )}
            </section>
          </>
        ) : (
          <div className="clinical-empty">
            <h2>Завершённых сессий пока нет</h2>
            <p>
              После завершения сессии здесь появятся оценки SUD, заметки и
              отчёт.
            </p>
          </div>
        )}

        <section className="report-history">
          <div className="clinical-section-heading">
            <div>
              <h2>История сессий</h2>
              <p>Нажмите на строку, чтобы открыть отчёт по сессии</p>
            </div>
          </div>

          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Сцена</th>
                  <th>Сложность</th>
                  <th>Время</th>
                  <th>SUD до</th>
                  <th>SUD после</th>
                  <th>Комментарий</th>
                </tr>
              </thead>

              <tbody>
                {completedSessions.map((session) => (
                  <tr
                    className={
                      selectedSession?.id === session.id
                        ? 'report-table__row--selected'
                        : ''
                    }
                    key={session.id}
                    onClick={() => setSelectedSessionId(session.id)}
                  >
                    <td>{formatDate(session.startTime)}</td>
                    <td>{session.scene || '—'}</td>
                    <td>{session.difficulty || '—'}</td>
                    <td>{getDurationMinutes(session)} мин</td>
                    <td>{session.sudBefore ?? '—'}</td>
                    <td>{session.sudAfter ?? '—'}</td>
                    <td>{getSessionComment(session)}</td>
                  </tr>
                ))}

                {completedSessions.length === 0 && (
                  <tr>
                    <td className="report-table__empty" colSpan="7">
                      История завершённых сессий пока пуста.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}