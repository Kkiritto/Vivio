import { useEffect, useState } from 'react';

import Modal from './ui/Modal.jsx';
import VivioLogo from './ui/VivioLogo.jsx';

export default function PatientFormModal({
  open,
  onClose,
  onSave,
  initialPatient = null,
}) {
  const [form, setForm] = useState({
    fullName: '',
    age: '',
    goal: '',
  });
  const [error, setError] = useState('');

  const isEditing = Boolean(initialPatient);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      fullName: initialPatient?.fullName || '',
      age: initialPatient?.age ? String(initialPatient.age) : '',
      goal: initialPatient?.goal || '',
    });
    setError('');
  }, [
    open,
    initialPatient?.id,
    initialPatient?.fullName,
    initialPatient?.age,
    initialPatient?.goal,
  ]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const fullName = form.fullName.trim();
    const goal = form.goal.trim();

    if (!fullName || !goal) {
      setError('Заполните ФИО и цель терапии.');
      return;
    }

    onSave({
      fullName,
      age: form.age,
      goal,
    });

    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} size="small">
      <div className="patient-form-modal">
        <VivioLogo iconOnly />

        <h2>
          {isEditing
            ? 'Редактирование данных пациента'
            : 'Заполните данные о пациенте'}
        </h2>

        <form className="patient-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>ФИО</span>
            <input
              className="form-control"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Введите ФИО"
              autoFocus
            />
          </label>

          <label className="form-field">
            <span>Возраст</span>
            <input
              className="form-control"
              name="age"
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={handleChange}
              placeholder="Введите возраст"
            />
          </label>

          <label className="form-field">
            <span>Цель терапии</span>
            <input
              className="form-control"
              name="goal"
              value={form.goal}
              onChange={handleChange}
              placeholder="Например, страх высоты"
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button
            className="button button--primary patient-form__submit"
            type="submit"
          >
            {isEditing ? 'Сохранить' : 'Добавить'}
          </button>
        </form>
      </div>
    </Modal>
  );
}