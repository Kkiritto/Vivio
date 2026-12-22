import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const {
    isLoading,
    isAuthenticated,
    authError,
    retryLocalSession,
  } = useAuth();

  if (isLoading) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
        }}
      >
        <p>Подключаем VIVIO…</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
        }}
      >
        <section role="alert" style={{ maxWidth: '480px' }}>
          <h1>Не удалось запустить приложение</h1>
          <p>
            {authError ||
              'Проверьте, что backend запущен, и повторите попытку.'}
          </p>
          <button type="button" onClick={retryLocalSession}>
            Повторить
          </button>
        </section>
      </main>
    );
  }

  return children ?? <Outlet />;
}