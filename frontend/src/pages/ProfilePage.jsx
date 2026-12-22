import { useEffect, useState } from 'react';
import { BriefcaseMedical, Mail, Save, UsersRound } from 'lucide-react';

import { useAppData } from '../context/AppContext.jsx';
import '../styles/profile-settings-help.scss';

function getInitials(fullName = '') {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'В'
  );
}

export default function ProfilePage() {
  const {
    therapist,
    patients = [],
    sessions = [],
    updateTherapist,
  } = useAppData();

  const [form, setForm] = useState({
    fullName: therapist?.fullName || '',
    role: therapist?.role || '',
    email: therapist?.email || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({
      fullName: therapist?.fullName || '',
      role: therapist?.role || '',
      email: therapist?.email || '',
    });
  }, [therapist?.fullName, therapist?.role, therapist?.email]);

  const completedSessions = sessions.filter(
    (session) => session.status === 'COMPLETED',
  ).length;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setMessage('');
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    const fullName = form.fullName.trim();
    const role = form.role.trim();
    const email = form.email.trim();

    if (!fullName) {
      setError('Введите имя специалиста.');
      return;
    }

    if (!role) {
      setError('Укажите должность или специализацию.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Проверьте правильность email.');
      return;
    }

    const updatedProfile = { fullName, role, email };

    updateTherapist(updatedProfile);
    setForm(updatedProfile);
    setError('');
    setMessage('Профиль сохранён.');
  }

  return (
    <main className="account-page">
      <header className="account-page__header">
        <div>
          <span className="account-page__eyebrow">Личные данные</span>
          <h1>Профиль специалиста</h1>
          <p>Управляйте контактными данными и информацией о профиле.</p>
        </div>
      </header>

      <section className="account-profile-summary">
        <div className="account-profile-summary__identity">
          <div className="account-avatar" aria-hidden="true">
            {getInitials(form.fullName)}
          </div>

          <div>
            <h2>{form.fullName || 'Имя специалиста'}</h2>
            <p>{form.role || 'Должность или специализация'}</p>
            <span className="account-profile-summary__email">
              <Mail size={14} />
              {form.email || 'Email не указан'}
            </span>
          </div>
        </div>

        <div className="account-profile-stats">
          <div>
            <UsersRound size={17} />
            <span>
              <strong>{patients.length}</strong>
              <small>пациентов</small>
            </span>
          </div>

          <div>
            <BriefcaseMedical size={17} />
            <span>
              <strong>{completedSessions}</strong>
              <small>завершённых сессий</small>
            </span>
          </div>
        </div>
      </section>

      <section className="account-card">
        <div className="account-card__heading">
          <div>
            <h2>Данные профиля</h2>
            <p>Изменения сохраняются в демонстрационных данных приложения.</p>
          </div>
        </div>

        <form className="account-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Имя специалиста</span>
            <input
              className="form-control"
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Например, Елена Смирнова"
              autoComplete="name"
              required
            />
          </label>

          <label className="form-field">
            <span>Должность или специализация</span>
            <input
              className="form-control"
              type="text"
              name="role"
              value={form.role}
              onChange={handleChange}
              placeholder="Например, психолог"
              required
            />
          </label>

          <label className="form-field">
            <span>Email</span>
            <input
              className="form-control"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </label>

          {error && <p className="form-error">{error}</p>}
          {message && (
            <p className="clinical-success-message">{message}</p>
          )}

          <div className="account-form__actions">
            <button className="button button--primary" type="submit">
              <Save size={15} />
              Сохранить изменения
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}