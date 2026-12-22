import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { useAppData } from '../context/AppContext.jsx';
import '../styles/clinical-pages.scss';

const SCENES = ['Мост', 'Балкон', 'Самолёт', 'Лифт', 'Водопад', 'Лес'];
const VISIBILITY_OPTIONS = ['Плохая', 'Средняя', 'Хорошая'];
const SOUND_OPTIONS = ['Тихо', 'Умеренно', 'Громко'];
const LIGHTING_OPTIONS = ['Тусклое', 'Дневное', 'Яркое'];
const WEATHER_OPTIONS = ['Ясно', 'Облачно', 'Дождь', 'Ветер'];
const MOVEMENT_OPTIONS = ['Медленно', 'Обычно', 'Быстро'];

function createDraft(step) {
  if (!step) {
    return {
      title: '',
      scene: 'Мост',
      difficulty: '1',
      expectedSud: '1',
      durationMinutes: '10',
      heightMeters: '1',
      visibility: 'Хорошая',
      sound: 'Тихо',
      lighting: 'Дневное',
      weather: 'Ясно',
      movement: 'Медленно',
    };
  }

  return {
    title: step.title || '',
    scene: step.scene || 'Мост',
    difficulty: String(step.difficulty ?? 1),
    expectedSud: String(step.expectedSud ?? 1),
    durationMinutes: String(step.durationMinutes ?? 10),
    heightMeters: String(step.parameters?.heightMeters ?? 1),
    visibility: step.parameters?.visibility || 'Хорошая',
    sound: step.parameters?.sound || 'Тихо',
    lighting: step.parameters?.lighting || 'Дневное',
    weather: step.parameters?.weather || 'Ясно',
    movement: step.parameters?.movement || 'Медленно',
  };
}

function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function HierarchyPage() {
  const { patientId } = useParams();

  const {
    patients,
    hierarchies,
    sessions,
    addHierarchyStep,
    updateHierarchyStep,
    deleteHierarchyStep,
    reorderHierarchySteps,
  } = useAppData();

  const patient = patients.find((item) => item.id === patientId);
  const storedSteps = hierarchies?.[patientId] || [];

  const steps = useMemo(
    () => [...storedSteps].sort((a, b) => a.stepOrder - b.stepOrder),
    [storedSteps],
  );

  const [selectedStepId, setSelectedStepId] = useState(null);
  const [draft, setDraft] = useState(createDraft(null));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const selectedStep =
    steps.find((step) => step.id === selectedStepId) || steps[0] || null;

  const completedSessionCount = sessions.filter(
    (session) =>
      session.patientId === patientId && session.status === 'COMPLETED',
  ).length;

  useEffect(() => {
    if (steps.length === 0) {
      setSelectedStepId(null);
      return;
    }

    const selectedStepExists = steps.some(
      (step) => step.id === selectedStepId,
    );

    if (!selectedStepExists) {
      setSelectedStepId(steps[0].id);
    }
  }, [steps, selectedStepId]);

  useEffect(() => {
    setDraft(createDraft(selectedStep));
    setMessage('');
    setError('');
  }, [selectedStep]);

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

  function handleDraftChange(event) {
    const { name, value } = event.target;

    setDraft((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage('');
    setError('');
  }

  function handleAddStep() {
    const step = addHierarchyStep(patientId);

    setSelectedStepId(step.id);
    setMessage('');
    setError('');
  }

  function handleSave(event) {
    event.preventDefault();

    if (!selectedStep) {
      setError('Сначала добавьте ступень иерархии.');
      return;
    }

    if (!draft.title.trim()) {
      setError('Введите название страха или ступени.');
      return;
    }

    updateHierarchyStep(patientId, selectedStep.id, {
      title: draft.title.trim(),
      scene: draft.scene,
      difficulty: Number(draft.difficulty) || 1,
      expectedSud: Number(draft.expectedSud) || 0,
      durationMinutes: Number(draft.durationMinutes) || 1,
      parameters: {
        heightMeters: Number(draft.heightMeters) || 0,
        visibility: draft.visibility,
        sound: draft.sound,
        lighting: draft.lighting,
        weather: draft.weather,
        movement: draft.movement,
      },
    });

    setMessage('Иерархия сохранена.');
    setError('');
  }

  function handleDeleteStep() {
    if (!selectedStep) return;

    const selectedIndex = steps.findIndex(
      (step) => step.id === selectedStep.id,
    );

    const remainingSteps = steps.filter(
      (step) => step.id !== selectedStep.id,
    );

    deleteHierarchyStep(patientId, selectedStep.id);

    const nextStep =
      remainingSteps[Math.max(0, selectedIndex - 1)] || remainingSteps[0];

    setSelectedStepId(nextStep?.id || null);
    setMessage('');
    setError('');
  }

  function handleMoveStep(stepId, direction) {
    const currentIndex = steps.findIndex((step) => step.id === stepId);
    const targetIndex = currentIndex + direction;

    if (
      currentIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= steps.length
    ) {
      return;
    }

    const orderedIds = steps.map((step) => step.id);

    [orderedIds[currentIndex], orderedIds[targetIndex]] = [
      orderedIds[targetIndex],
      orderedIds[currentIndex],
    ];

    reorderHierarchySteps(patientId, orderedIds);
    setMessage('');
  }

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
            <h1>Иерархия страхов</h1>
            <p>Расположите ступени от менее страшной к более страшной.</p>
          </div>
        </div>

        <div className="clinical-patient-info">
          <div>
            <span>ФИО</span>
            <strong>
              <span className="patient-avatar">
                {getInitials(patient.fullName)}
              </span>
              {patient.fullName}
            </strong>
          </div>

          <div>
            <span>Цель терапии</span>
            <strong>{patient.goal || 'Не указана'}</strong>
          </div>

          <div>
            <span>Пройдено сессий</span>
            <strong>{completedSessionCount}</strong>
          </div>
        </div>

        <div className="hierarchy-layout">
          <section className="hierarchy-list-panel">
            <h2>От менее страшного к более страшному</h2>

            <div className="hierarchy-step-list">
              {steps.map((step, index) => (
                <article
                  className={`hierarchy-step ${
                    selectedStep?.id === step.id
                      ? 'hierarchy-step--active'
                      : ''
                  }`}
                  key={step.id}
                >
                  <button
                    className="hierarchy-step__select"
                    type="button"
                    onClick={() => setSelectedStepId(step.id)}
                  >
                    <span className="hierarchy-step__number">{index + 1}</span>

                    <span className="hierarchy-step__text">
                      <strong>{step.title || 'Новая ступень'}</strong>
                      <span>
                        {step.scene} · уровень {step.difficulty}/10
                      </span>
                      <span>
                        Высота {step.parameters?.heightMeters ?? 0} м · SUD{' '}
                        {step.expectedSud ?? 0}
                      </span>
                    </span>
                  </button>

                  <div className="hierarchy-step__order">
                    <button
                      type="button"
                      aria-label="Переместить ступень выше"
                      disabled={index === 0}
                      onClick={() => handleMoveStep(step.id, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>

                    <button
                      type="button"
                      aria-label="Переместить ступень ниже"
                      disabled={index === steps.length - 1}
                      onClick={() => handleMoveStep(step.id, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </article>
              ))}

              {steps.length === 0 && (
                <div className="clinical-empty clinical-empty--compact">
                  Ступеней пока нет. Добавьте первую ступень иерархии.
                </div>
              )}
            </div>

            <button
              className="button button--primary hierarchy-add-button"
              type="button"
              onClick={handleAddStep}
            >
              <Plus size={15} />
              Добавить ступень
            </button>
          </section>

          <section className="hierarchy-editor">
            {selectedStep ? (
              <form onSubmit={handleSave}>
                <div className="hierarchy-editor__heading">
                  <div>
                    <span>Ступень {selectedStep.stepOrder}</span>
                    <h2>Настройка</h2>
                  </div>

                  <button
                    className="icon-button icon-button--danger"
                    type="button"
                    aria-label="Удалить ступень"
                    title="Удалить ступень"
                    onClick={handleDeleteStep}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <label className="form-field">
                  <span>Название страха или шага</span>
                  <input
                    className="form-control"
                    name="title"
                    value={draft.title}
                    onChange={handleDraftChange}
                    placeholder="Например, выйти на балкон"
                  />
                </label>

                <div className="hierarchy-fields-grid">
                  <label className="form-field">
                    <span>VR-сцена</span>
                    <select
                      className="form-control"
                      name="scene"
                      value={draft.scene}
                      onChange={handleDraftChange}
                    >
                      {SCENES.map((scene) => (
                        <option value={scene} key={scene}>
                          {scene}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span>Сложность, 1–10</span>
                    <input
                      className="form-control"
                      name="difficulty"
                      type="number"
                      min="1"
                      max="10"
                      value={draft.difficulty}
                      onChange={handleDraftChange}
                    />
                  </label>

                  <label className="form-field">
                    <span>Высота, м</span>
                    <input
                      className="form-control"
                      name="heightMeters"
                      type="number"
                      min="0"
                      max="10000"
                      value={draft.heightMeters}
                      onChange={handleDraftChange}
                    />
                  </label>

                  <label className="form-field">
                    <span>Ожидаемый SUD, 0–10</span>
                    <input
                      className="form-control"
                      name="expectedSud"
                      type="number"
                      min="0"
                      max="10"
                      value={draft.expectedSud}
                      onChange={handleDraftChange}
                    />
                  </label>

                  <label className="form-field">
                    <span>Длительность этапа, мин</span>
                    <input
                      className="form-control"
                      name="durationMinutes"
                      type="number"
                      min="1"
                      max="180"
                      value={draft.durationMinutes}
                      onChange={handleDraftChange}
                    />
                  </label>

                  <label className="form-field">
                    <span>Видимость</span>
                    <select
                      className="form-control"
                      name="visibility"
                      value={draft.visibility}
                      onChange={handleDraftChange}
                    >
                      {VISIBILITY_OPTIONS.map((option) => (
                        <option value={option} key={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span>Звук окружения</span>
                    <select
                      className="form-control"
                      name="sound"
                      value={draft.sound}
                      onChange={handleDraftChange}
                    >
                      {SOUND_OPTIONS.map((option) => (
                        <option value={option} key={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span>Освещение</span>
                    <select
                      className="form-control"
                      name="lighting"
                      value={draft.lighting}
                      onChange={handleDraftChange}
                    >
                      {LIGHTING_OPTIONS.map((option) => (
                        <option value={option} key={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span>Погода</span>
                    <select
                      className="form-control"
                      name="weather"
                      value={draft.weather}
                      onChange={handleDraftChange}
                    >
                      {WEATHER_OPTIONS.map((option) => (
                        <option value={option} key={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    <span>Скорость движения</span>
                    <select
                      className="form-control"
                      name="movement"
                      value={draft.movement}
                      onChange={handleDraftChange}
                    >
                      {MOVEMENT_OPTIONS.map((option) => (
                        <option value={option} key={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {error && <p className="form-error">{error}</p>}

                {message && (
                  <p className="clinical-success-message">{message}</p>
                )}

                <button
                  className="button button--primary hierarchy-save-button"
                  type="submit"
                >
                  <Save size={15} />
                  Сохранить параметры
                </button>
              </form>
            ) : (
              <div className="clinical-empty">
                <h2>Добавьте ступень</h2>
                <p>После этого здесь появятся настройки сцены и среды.</p>
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}