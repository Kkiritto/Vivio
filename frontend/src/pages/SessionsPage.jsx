import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  FileText,
  Play,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { useAppData } from '../context/AppContext.jsx';
import '../styles/sessions-page.scss';

const TABS = [
  { id: 'upcoming', label: 'Предстоящие' },
  { id: 'completed', label: 'История' },
  { id: 'all', label: 'Все сессии' },
];

function getSessionStatus(session) {
  const status = String(session.status || 'PLANNED').toUpperCase();

  if (status === 'COMPLETED') {
    return {
      label: 'Завершена',
      className: 'completed',
    };
  }

  if (['IN_PROGRESS', 'ACTIVE', 'PAUSED'].includes(status)) {
    return {
      label: status === 'PAUSED' ? 'На паузе' : 'В процессе',
      className: 'active',
    };
  }

  if (['CANCELLED', 'CANCELED'].includes(status)) {
    return {
      label: 'Отменена',
      className: 'cancelled',
    };
  }

  return {
    label: 'Запланирована',
    className: 'planned',
  };
}

function getSessionTimestamp(session) {
  const value = session.startTime || session.createdAt;

  if (!value) return 0;

  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function formatDate(value) {
  if (!value) return 'Дата не указана';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }

  return date.toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) return 'Время не указано';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Время не указано';
  }

  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDurationMinutes(session) {
  const storedDuration = Number(session.durationMinutes);

  if (Number.isFinite(storedDuration) && storedDuration > 0) {
    return Math.round(storedDuration);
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

function formatDuration(session) {
  const minutes = getDurationMinutes(session);

  if (minutes <= 0) {
    return 'Длительность не указана';
  }

  if (minutes < 60) {
    return `${minutes} мин`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0
    ? `${hours} ч ${remainingMinutes} мин`
    : `${hours} ч`;
}

function getPatientName(session, patients) {
  if (session.patientName) {
    return session.patientName;
  }

  const patient = patients.find((item) => item.id === session.patientId);

  return patient?.fullName || 'Пациент не указан';
}

function isCancelled(session) {
  const status = String(session.status || '').toUpperCase();
  return status === 'CANCELLED' || status === 'CANCELED';
}

function isCompleted(session) {
  return String(session.status || '').toUpperCase() === 'COMPLETED';
}

function matchesTab(session, activeTab) {
  if (activeTab === 'all') return true;
  if (activeTab === 'completed') return isCompleted(session);

  return !isCompleted(session) && !isCancelled(session);
}

export default function SessionsPage() {
  const { sessions, patients } = useAppData();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [search, setSearch] = useState('');

  const upcomingCount = sessions.filter(
    (session) => !isCompleted(session) && !isCancelled(session),
  ).length;

  const completedCount = sessions.filter(isCompleted).length;

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('ru-RU');

    return sessions
      .filter((session) => matchesTab(session, activeTab))
      .filter((session) => {
        if (!query) return true;

        const patientName = getPatientName(session, patients);
        const searchableText = [
          patientName,
          session.scene,
          session.difficulty,
          session.status,
        ]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('ru-RU');

        return searchableText.includes(query);
      })
      .sort((first, second) => {
        if (activeTab === 'completed') {
          return getSessionTimestamp(second) - getSessionTimestamp(first);
        }

        if (activeTab === 'all') {
          const firstCompleted = isCompleted(first);
          const secondCompleted = isCompleted(second);

          if (firstCompleted !== secondCompleted) {
            return firstCompleted ? 1 : -1;
          }
        }

        return getSessionTimestamp(first) - getSessionTimestamp(second);
      });
  }, [sessions, patients, activeTab, search]);

  return (
    <main className="sessions-page">
      <header className="sessions-page__header">
        <div>
          <span className="sessions-page__eyebrow">Рабочее пространство</span>
          <h1>Сессии</h1>
          <p>Расписание и история терапевтических сессий.</p>
        </div>

        <Link className="button button--primary" to="/patients">
          <Plus size={16} />
          Новая сессия
        </Link>
      </header>

      <section className="sessions-overview" aria-label="Сводка сессий">
        <article className="sessions-overview__item">
          <span className="sessions-overview__icon">
            <CalendarDays size={18} />
          </span>
          <span>
            <small>Предстоящие</small>
            <strong>{upcomingCount}</strong>
          </span>
        </article>

        <article className="sessions-overview__item">
          <span className="sessions-overview__icon sessions-overview__icon--green">
            <FileText size={18} />
          </span>
          <span>
            <small>Завершённые</small>
            <strong>{completedCount}</strong>
          </span>
        </article>

        <article className="sessions-overview__item">
          <span className="sessions-overview__icon sessions-overview__icon--blue">
            <UserRound size={18} />
          </span>
          <span>
            <small>Пациенты</small>
            <strong>{patients.length}</strong>
          </span>
        </article>
      </section>

      <section className="sessions-panel">
        <div className="sessions-panel__toolbar">
          <div className="sessions-tabs" role="tablist" aria-label="Фильтр сессий">
            {TABS.map((tab) => (
              <button
                className={`sessions-tabs__button ${
                  activeTab === tab.id ? 'sessions-tabs__button--active' : ''
                }`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="sessions-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по пациенту или сцене"
              aria-label="Поиск по пациенту или сцене"
            />
          </label>
        </div>

        {filteredSessions.length > 0 ? (
          <div className="sessions-list">
            {filteredSessions.map((session) => {
              const status = getSessionStatus(session);
              const patientName = getPatientName(session, patients);
              const isSessionCompleted = isCompleted(session);

              return (
                <article className="sessions-item" key={session.id}>
                  <div className="sessions-item__date">
                    <span>{formatDate(session.startTime || session.createdAt)}</span>
                    <strong>{formatTime(session.startTime)}</strong>
                  </div>

                  <div className="sessions-item__content">
                    <div className="sessions-item__heading">
                      {session.patientId ? (
                        <Link
                          className="sessions-item__patient"
                          to={`/patients/${session.patientId}`}
                        >
                          {patientName}
                        </Link>
                      ) : (
                        <strong className="sessions-item__patient">
                          {patientName}
                        </strong>
                      )}

                      <span
                        className={`sessions-status sessions-status--${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="sessions-item__details">
                      <span>
                        <CalendarDays size={14} />
                        {session.scene || 'Сцена не выбрана'}
                      </span>
                      <span>
                        <Clock3 size={14} />
                        {formatDuration(session)}
                      </span>
                      {session.difficulty && (
                        <span>Сложность: {session.difficulty}</span>
                      )}
                    </div>
                  </div>

                  <div className="sessions-item__action">
                    {isSessionCompleted && session.patientId ? (
                      <Link
                        className="button button--outline sessions-action-button"
                        to={`/patients/${session.patientId}/reports`}
                      >
                        <FileText size={15} />
                        Отчёт
                      </Link>
                    ) : !isCancelled(session) ? (
                      <Link
                        className="button button--primary sessions-action-button"
                        to={`/session/${session.id}`}
                      >
                        <Play size={15} />
                        Открыть
                      </Link>
                    ) : (
                      <span className="sessions-item__cancelled">
                        Сессия отменена
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="sessions-empty">
            <CalendarDays size={28} />
            <h2>
              {search.trim()
                ? 'Ничего не найдено'
                : activeTab === 'completed'
                  ? 'История пока пуста'
                  : 'Сессий пока нет'}
            </h2>
            <p>
              {search.trim()
                ? 'Попробуйте изменить поисковый запрос.'
                : activeTab === 'completed'
                  ? 'Завершённые сессии и отчёты появятся здесь.'
                  : 'Выберите пациента, чтобы подготовить новую сессию.'}
            </p>

            {!search.trim() && activeTab === 'upcoming' && (
              <Link className="button button--primary" to="/patients">
                <Plus size={15} />
                Перейти к пациентам
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}