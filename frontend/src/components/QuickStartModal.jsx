import { useEffect, useState } from 'react';

import Modal from './ui/Modal.jsx';

const SCENES = ['Мост', 'Балкон', 'Самолёт', 'Лифт', 'Водопад', 'Лес'];
const DIFFICULTIES = ['Низкая', 'Средняя', 'Высокая'];

export default function QuickStartModal({
  open,
  onClose,
  patients,
  onContinue,
}) {
  const [patientId, setPatientId] = useState('');
  const [scene, setScene] = useState(SCENES[0]);
  const [difficulty, setDifficulty] = useState('Средняя');

  useEffect(() => {
    if (open) {
      setPatientId(patients[0]?.id || '');
      setScene(SCENES[0]);
      setDifficulty('Средняя');
    }
  }, [open, patients]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!patientId) {
      return;
    }

    onContinue({
      patientId,
      scene,
      difficulty,
    });
  }

  return (
    <Modal open={open} onClose={onClose} size="small">
      <div className="quick-start-modal">
        <h2>Новая сессия</h2>
        <p className="modal-subtitle">
          Выберите пациента и параметры сцены
        </p>

        {patients.length === 0 ? (
          <div className="empty-message">
            Сначала добавьте пациента, чтобы начать сессию.
          </div>
        ) : (
          <form className="patient-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Пациент</span>
              <select
                className="form-control"
                value={patientId}
                onChange={(event) => setPatientId(event.target.value)}
                required
              >
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>VR-сцена</span>
              <select
                className="form-control"
                value={scene}
                onChange={(event) => setScene(event.target.value)}
              >
                {SCENES.map((sceneOption) => (
                  <option key={sceneOption} value={sceneOption}>
                    {sceneOption}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Стартовый уровень сложности</span>
              <select
                className="form-control"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
              >
                {DIFFICULTIES.map((difficultyOption) => (
                  <option key={difficultyOption} value={difficultyOption}>
                    {difficultyOption}
                  </option>
                ))}
              </select>
            </label>

            <button
              className="button button--primary patient-form__submit"
              type="submit"
            >
              Продолжить
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}