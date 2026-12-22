import { useNavigate } from 'react-router-dom';

export default function PlaceholderPage({ title, description }) {
  const navigate = useNavigate();

  return (
    <section className="placeholder-card">
      <h1>{title}</h1>
      <p>{description}</p>

      <p className="placeholder-card__note">
        Этот экран добавим следующим этапом. Пока можно вернуться к главной
        странице или открыть список пациентов.
      </p>

      <div className="placeholder-card__actions">
        <button
          className="button button--outline"
          type="button"
          onClick={() => navigate('/')}
        >
          На главную
        </button>

        <button
          className="button button--primary"
          type="button"
          onClick={() => navigate('/patients')}
        >
          К пациентам
        </button>
      </div>
    </section>
  );
}