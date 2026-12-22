import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import PatientFormModal from '../components/PatientFormModal.jsx';
import QuickStartModal from '../components/QuickStartModal.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useAppData } from '../context/AppContext.jsx';

function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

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
    month: '2-digit',
    year: 'numeric',
  });
}

function getSudChange(sessions) {
  const completedSessions = sessions.filter(
    (session) =>
      session.status === 'COMPLETED' &&
      session.sudBefore != null &&
      session.sudAfter != null,
  );

  if (completedSessions.length === 0) {
    return '—';
  }

  const averageChange =
    completedSessions.reduce(
      (total, session) => total + session.sudAfter - session.sudBefore,
      0,
    ) / completedSessions.length;

  const sign = averageChange < 0 ? '−' : averageChange > 0 ? '+' : '';

  return `${sign}${Math.abs(averageChange).toLocaleString('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}`;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { patients, sessions, addPatient } = useAppData();

  const [patientSearch, setPatientSearch] = useState('');
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  const todaySessions = useMemo(() => {
    const now = new Date();

    return sessions
      .filter((session) => {
        if (session.status !== 'PLANNED' || !session.startTime) {
          return false;
        }

        const sessionDate = new Date(session.startTime);

        return (
          sessionDate.getDate() === now.getDate() &&
          sessionDate.getMonth() === now.getMonth() &&
          sessionDate.getFullYear() === now.getFullYear()
        );
      })
      .sort((first, second) => {
        return new Date(first.startTime) - new Date(second.startTime);
      });
  }, [sessions]);

  const activePatientCount = patients.filter(
    (patient) => patient.status === 'ACTIVE',
  ).length;

  const currentDate = new Date();

  const monthlySessionCount = sessions.filter((session) => {
    if (!session.startTime) return false;

    const sessionDate = new Date(session.startTime);

    return (
      sessionDate.getMonth() === currentDate.getMonth() &&
      sessionDate.getFullYear() === currentDate.getFullYear()
    );
  }).length;

  const filteredPatients = patients
    .filter((patient) => {
      const query = patientSearch.trim().toLowerCase();

      return (
        patient.status !== 'ARCHIVED' &&
        patient.fullName.toLowerCase().includes(query)
      );
    })
    .slice(0, 8);

  const selectedPatient = selectedSession
    ? patients.find((patient) => patient.id === selectedSession.patientId)
    : null;

  function handleQuickStart({ patientId, scene, difficulty }) {
    setIsQuickStartOpen(false);

    navigate(`/patients/${patientId}`, {
      state: { scene, difficulty },
    });
  }

  function handleOpenSessionPatient() {
    if (!selectedSession?.patientId) return;

    const { patientId, scene, difficulty } = selectedSession;

    setSelectedSession(null);

    navigate(`/patients/${patientId}`, {
      state: { scene, difficulty },
    });
  }

  return (
    <>
      <section className="stat-grid">
        <article className="stat-card">
          <span className="stat-card__label">Пациенты в работе</span>
          <strong className="stat-card__value">{activePatientCount}</strong>
          <span className="stat-card__caption">Активные карточки пациентов</span>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Сессии в этом месяце</span>
          <strong className="stat-card__value">{monthlySessionCount}</strong>
          <span className="stat-card__caption">
            Запланированные и проведённые
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Средняя динамика SUD</span>
          <strong className="stat-card__value">{getSudChange(sessions)}</strong>
          <span className="stat-card__caption stat-card__caption--positive">
            Изменение оценки тревоги
          </span>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Ближайшая встреча</span>
          <strong className="stat-card__value">
            {todaySessions.length > 0
              ? formatTime(todaySessions[0].startTime)
              : '—'}
          </strong>
          <span className="stat-card__caption">
            {todaySessions.length > 0
              ? todaySessions[0].patientName
              : 'Нет встреч на сегодня'}
          </span>
        </article>
      </section>

      <section className="dashboard-columns">
        <article className="surface-card schedule-card">
          <div className="section-heading">
            <div>
              <h2>Расписание на сегодня</h2>
              <p>Ваши запланированные сессии</p>
            </div>
          </div>

          {todaySessions.length > 0 ? (
            <div className="schedule-list">
              {todaySessions.slice(0, 6).map((session) => (
                <div className="schedule-row" key={session.id}>
                  <span className="schedule-row__dot" />

                  <div className="schedule-row__main">
                    <strong>Сегодня&nbsp; {formatTime(session.startTime)}</strong>
                    <span>
                      {session.patientName} · {session.scene}
                    </span>
                  </div>

                  <button
                    className="button button--outline button--small"
                    type="button"
                    onClick={() => setSelectedSession(session)}
                  >
                    Открыть
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-message">
              На сегодня пока нет запланированных сессий.
            </div>
          )}
        </article>

        <div className="dashboard-right">
          <article className="surface-card quick-card">
            <div className="section-heading">
              <div>
                <h2>Быстрый старт</h2>
                <p>Начните новую терапевтическую сессию</p>
              </div>
            </div>

            <div className="quick-card__actions">
              <button
                className="button button--primary button--full"
                type="button"
                onClick={() => setIsQuickStartOpen(true)}
              >
                + Новая сессия
              </button>

              <button
                className="button button--soft button--full"
                type="button"
                onClick={() => setIsAddPatientOpen(true)}
              >
                + Добавить пациента
              </button>
            </div>
          </article>

          <article className="surface-card patient-widget">
            <div className="section-heading">
              <div>
                <h2>Пациенты</h2>
              </div>

              <button
                className="text-button"
                type="button"
                onClick={() => navigate('/patients')}
              >
                Все пациенты
              </button>
            </div>

            <label className="search-box">
              <Search size={15} />
              <input
                type="search"
                value={patientSearch}
                onChange={(event) => setPatientSearch(event.target.value)}
                placeholder="Найти пациента"
                aria-label="Найти пациента"
              />
            </label>

            <div className="patient-widget__list">
              {filteredPatients.map((patient) => {
                const patientSessionCount = sessions.filter(
                  (session) => session.patientId === patient.id,
                ).length;

                return (
                  <button
                    className="patient-mini-row"
                    type="button"
                    key={patient.id}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <span className="patient-avatar">
                      {getInitials(patient.fullName)}
                    </span>

                    <span className="patient-mini-row__text">
                      <strong>{patient.fullName}</strong>
                      <span>{patient.goal || 'Цель терапии не указана'}</span>
                    </span>

                    <span className="patient-count">
                      {patientSessionCount} сесс.
                    </span>
                  </button>
                );
              })}

              {filteredPatients.length === 0 && (
                <div className="empty-message">Пациенты не найдены.</div>
              )}
            </div>
          </article>
        </div>
      </section>

      <PatientFormModal
        open={isAddPatientOpen}
        onClose={() => setIsAddPatientOpen(false)}
        onSave={addPatient}
      />

      <QuickStartModal
        open={isQuickStartOpen}
        onClose={() => setIsQuickStartOpen(false)}
        patients={patients.filter((patient) => patient.status !== 'ARCHIVED')}
        onContinue={handleQuickStart}
      />

      <Modal
        open={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        size="large"
      >
        {selectedSession && (
          <div className="session-details">
            <h2>Сессия: {selectedSession.scene}</h2>

            <div className="session-details__grid">
              <div>
                <span>ФИО</span>
                <strong>
                  {selectedPatient?.fullName || selectedSession.patientName}
                </strong>
              </div>

              <div>
                <span>Дата</span>
                <strong>{formatDate(selectedSession.startTime)}</strong>
              </div>

              <div>
                <span>Время начала</span>
                <strong>{formatTime(selectedSession.startTime)}</strong>
              </div>

              <div>
                <span>Длительность</span>
                <strong>
                  {selectedSession.durationMinutes
                    ? `${selectedSession.durationMinutes} мин`
                    : '—'}
                </strong>
              </div>

              <div>
                <span>VR-сцена</span>
                <strong>{selectedSession.scene}</strong>
              </div>

              <div>
                <span>Сложность</span>
                <strong>{selectedSession.difficulty || '—'}</strong>
              </div>
            </div>

            <div className="session-details__notes">
              <strong>Заметки</strong>

              {selectedSession.notes?.length > 0 ? (
                selectedSession.notes.map((note) => (
                  <p key={note.id}>{note.text}</p>
                ))
              ) : (
                <p>Пока нет заметок.</p>
              )}
            </div>

            <button
              className="button button--primary"
              type="button"
              onClick={handleOpenSessionPatient}
            >
              Открыть карточку пациента
            </button>
          </div>
        )}
      </Modal>
    </>
  );
}