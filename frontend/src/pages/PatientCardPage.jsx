import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Pencil } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import PatientFormModal from '../components/PatientFormModal.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useAppData } from '../context/AppContext.jsx';

const SCENES = ['Мост', 'Балкон', 'Самолёт', 'Лифт', 'Водопад', 'Лес'];
const DIFFICULTIES = ['Низкая', 'Средняя', 'Высокая'];

function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function formatDate(value) {
  if (!value) {
    return '—';
  }

  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatTime(value) {
  if (!value) {
    return '—';
  }

  return new Date(value).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getSessionStatusText(session) {
  if (session.status === 'PLANNED') {
    return 'Запланирована';
  }

  if (session.status === 'IN_PROGRESS') {
    return 'В процессе';
  }

  if (session.status === 'COMPLETED') {
    return `SUD ${session.sudBefore ?? '—'} → ${session.sudAfter ?? '—'}`;
  }

  return 'Статус не указан';
}

export default function PatientCardPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { patients, sessions, addSession, updatePatient } = useAppData();

  const patient = patients.find((item) => item.id === patientId);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [scene, setScene] = useState(location.state?.scene || '');
  const [difficulty, setDifficulty] = useState(
    location.state?.difficulty || '',
  );
  const [sudBefore, setSudBefore] = useState(5);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.scene) {
      setScene(location.state.scene);
    }

    if (location.state?.difficulty) {
      setDifficulty(location.state.difficulty);
    }
  }, [location.state]);

  const patientSessions = useMemo(() => {
    return sessions
      .filter((session) => session.patientId === patientId)
      .sort((first, second) => {
        return new Date(second.startTime) - new Date(first.startTime);
      });
  }, [sessions, patientId]);

  const completedSessions = patientSessions.filter(
    (session) => session.status === 'COMPLETED',
  );

  if (!patient) {
    return (
      <section className="empty-state">
        <strong>Пациент не найден</strong>

        <Link className="button button--outline" to="/patients">
          Вернуться к списку пациентов
        </Link>
      </section>
    );
  }

  function handleRequestStart() {
    if (!scene || !difficulty) {
      setError('Выберите VR-сцену и уровень сложности.');
      return;
    }

    setError('');
    setIsConfirmModalOpen(true);
  }

  function handleConfirmStart() {
    const startTime = new Date().toISOString();

    const session = addSession({
      patientId: patient.id,
      patientName: patient.fullName,
      scene,
      difficulty,
      status: 'IN_PROGRESS',
      startTime,
      sudBefore: Number(sudBefore),
      sudLevels: [
        {
          id: `sud-${Date.now()}`,
          value: Number(sudBefore),
          status: 'BEFORE',
          time: startTime,
        },
      ],
    });

    setIsConfirmModalOpen(false);
    navigate(`/session/${session.id}`);
  }

  return (
    <>
      <div className="breadcrumb">
        <Link to="/patients">
          <ChevronLeft size={16} />
          Список пациентов
        </Link>
      </div>

      <section className="patient-card-surface">
        <div className="patient-card-title-row">
          <h1>Карточка пациента</h1>

          <button
            className="button button--outline button--small"
            type="button"
            onClick={() => setIsEditModalOpen(true)}
          >
            <Pencil size={14} />
            Изменить
          </button>
        </div>

        <div className="patient-summary-strip">
          <div className="patient-summary-person">
            <span className="patient-avatar patient-avatar--large">
              {getInitials(patient.fullName)}
            </span>

            <div>
              <span>ФИО</span>
              <strong>{patient.fullName}</strong>
            </div>
          </div>

          <div className="patient-summary-item">
            <span>Цель терапии</span>
            <strong>{patient.goal || 'Не указана'}</strong>
          </div>

          <div className="patient-summary-item">
            <span>Возраст</span>
            <strong>{patient.age ? `${patient.age} лет` : '—'}</strong>
          </div>

          <div className="patient-summary-item patient-summary-item--center">
            <span>Пройдено сессий</span>
            <strong>{completedSessions.length}</strong>
          </div>
        </div>

        <div className="patient-card-actions">
          <button
            className="button button--outline"
            type="button"
            onClick={() => navigate(`/patients/${patient.id}/reports`)}
          >
            Итоги сессий
          </button>

          <button
            className="button button--outline"
            type="button"
            onClick={() => navigate(`/patients/${patient.id}/hierarchy`)}
          >
            Иерархия страхов
          </button>
        </div>

        <section className="prep-panel">
          <div className="section-heading">
            <div>
              <h2>Подготовка к сессии</h2>
              <p>Выберите сцену и стартовую сложность</p>
            </div>
          </div>

          <div className="prep-grid">
            <label className="form-field">
              <span>VR-сцена</span>

              <select
                className="form-control"
                value={scene}
                onChange={(event) => setScene(event.target.value)}
              >
                <option value="">Выберите сцену</option>

                {SCENES.map((sceneOption) => (
                  <option key={sceneOption} value={sceneOption}>
                    {sceneOption}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Уровень сложности</span>

              <select
                className="form-control"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
              >
                <option value="">Выберите уровень сложности</option>

                {DIFFICULTIES.map((difficultyOption) => (
                  <option key={difficultyOption} value={difficultyOption}>
                    {difficultyOption}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="sud-before-control">
            <div className="sud-before-control__heading">
              <label htmlFor="sud-before">
                SUD до сессии: <strong>{sudBefore}/10</strong>
              </label>

              <span>Оценка субъективного уровня тревоги</span>
            </div>

            <input
              id="sud-before"
              type="range"
              min="0"
              max="10"
              step="1"
              value={sudBefore}
              onChange={(event) => setSudBefore(Number(event.target.value))}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="prep-panel__footer">
            <button
              className="button button--primary"
              type="button"
              onClick={handleRequestStart}
            >
              Начать сессию
            </button>
          </div>
        </section>

        <section className="patient-history">
          <div className="section-heading">
            <div>
              <h2>История сессий</h2>
              <p>Последние сессии пациента</p>
            </div>

            <button
              className="text-button"
              type="button"
              onClick={() => navigate(`/patients/${patient.id}/reports`)}
            >
              Все итоги
            </button>
          </div>

          {patientSessions.length > 0 ? (
            <div className="patient-history__list">
              {patientSessions.slice(0, 5).map((session) => (
                <div className="patient-history-row" key={session.id}>
                  <span
                    className={`patient-history-row__status ${
                      session.status === 'COMPLETED' ? 'is-completed' : ''
                    }`}
                  />

                  <div>
                    <strong>
                      {formatDate(session.startTime)} ·{' '}
                      {formatTime(session.startTime)}
                    </strong>

                    <span>
                      {session.scene} ·{' '}
                      {session.difficulty || 'Сложность не указана'}
                    </span>
                  </div>

                  <span className="patient-history-row__sud">
                    {getSessionStatusText(session)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-message">
              У пациента пока нет истории сессий.
            </div>
          )}
        </section>
      </section>

      <PatientFormModal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialPatient={patient}
        onSave={(changes) => updatePatient(patient.id, changes)}
      />

      <Modal
        open={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        size="small"
      >
        <div className="session-confirmation">
          <h2>Начать сессию?</h2>

          <p>
            Пациент: <strong>{patient.fullName}</strong>
          </p>

          <p>
            Сцена: <strong>{scene}</strong>
          </p>

          <p>
            Уровень сложности: <strong>{difficulty}</strong>
          </p>

          <div className="session-confirmation__actions">
            <button
              className="button button--outline"
              type="button"
              onClick={() => setIsConfirmModalOpen(false)}
            >
              Нет
            </button>

            <button
              className="button button--primary"
              type="button"
              onClick={handleConfirmStart}
            >
              Да, начать
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}