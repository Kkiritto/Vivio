import { useEffect, useState } from 'react';
import {
  Check,
  Info,
  Moon,
  Save,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';

import { useAppData } from '../context/AppContext.jsx';
import '../styles/profile-settings-help.scss';

export default function SettingsPage() {
  const { settings = {}, updateSettings } = useAppData();

  const [deviceName, setDeviceName] = useState(settings.deviceName || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const currentTheme = settings.theme === 'dark' ? 'dark' : 'light';
  const deviceConnected = Boolean(settings.deviceConnected);

  useEffect(() => {
    setDeviceName(settings.deviceName || '');
  }, [settings.deviceName]);

  function handleThemeChange(theme) {
    updateSettings({ theme });
    setMessage(
      theme === 'dark'
        ? 'Включена тёмная тема.'
        : 'Включена светлая тема.',
    );
    setError('');
  }

  function handleDeviceNameChange(event) {
    setDeviceName(event.target.value);
    setMessage('');
    setError('');
  }

  function handleSaveDevice(event) {
    event.preventDefault();

    const trimmedName = deviceName.trim();

    if (!trimmedName) {
      setError('Введите название VR-устройства.');
      return;
    }

    updateSettings({ deviceName: trimmedName });
    setDeviceName(trimmedName);
    setError('');
    setMessage('Настройки устройства сохранены.');
  }

  function handleConnectionToggle() {
    const nextConnected = !deviceConnected;

    updateSettings({ deviceConnected: nextConnected });
    setMessage(
      nextConnected
        ? 'Демонстрационный статус изменён на «Подключено».'
        : 'Демонстрационный статус изменён на «Не подключено».',
    );
    setError('');
  }

  return (
    <main className="account-page">
      <header className="account-page__header">
        <div>
          <span className="account-page__eyebrow">Персонализация</span>
          <h1>Настройки</h1>
          <p>Выберите тему интерфейса и настройте данные VR-устройства.</p>
        </div>
      </header>

      <section className="account-card">
        <div className="account-card__heading">
          <div>
            <h2>Внешний вид</h2>
            <p>Выберите удобную тему приложения.</p>
          </div>
        </div>

        <div className="theme-options" role="group" aria-label="Тема интерфейса">
          <button
            className={`theme-option ${
              currentTheme === 'light' ? 'theme-option--active' : ''
            }`}
            type="button"
            aria-pressed={currentTheme === 'light'}
            onClick={() => handleThemeChange('light')}
          >
            <span className="theme-option__icon">
              <Sun size={20} />
            </span>
            <span>
              <strong>Светлая</strong>
              <small>Светлый фон и тёмный текст</small>
            </span>
            {currentTheme === 'light' && (
              <Check className="theme-option__check" size={17} />
            )}
          </button>

          <button
            className={`theme-option ${
              currentTheme === 'dark' ? 'theme-option--active' : ''
            }`}
            type="button"
            aria-pressed={currentTheme === 'dark'}
            onClick={() => handleThemeChange('dark')}
          >
            <span className="theme-option__icon theme-option__icon--dark">
              <Moon size={19} />
            </span>
            <span>
              <strong>Тёмная</strong>
              <small>Тёмный фон для комфортной работы</small>
            </span>
            {currentTheme === 'dark' && (
              <Check className="theme-option__check" size={17} />
            )}
          </button>
        </div>
      </section>

      <section className="account-card">
        <div className="account-card__heading">
          <div>
            <h2>VR-устройство</h2>
            <p>Укажите устройство, которое используете для работы.</p>
          </div>

          <span
            className={`device-status ${
              deviceConnected
                ? 'device-status--connected'
                : 'device-status--disconnected'
            }`}
          >
            {deviceConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {deviceConnected ? 'Подключено · демо' : 'Не подключено'}
          </span>
        </div>

        <form className="account-form" onSubmit={handleSaveDevice}>
          <label className="form-field">
            <span>Название устройства</span>
            <input
              className="form-control"
              type="text"
              value={deviceName}
              onChange={handleDeviceNameChange}
              placeholder="Например, Meta Quest 3"
            />
          </label>

          <div className="device-demo-notice">
            <Info size={16} />
            <p>
              Проверка соединения с VR-шлемом пока не реализована. Кнопка ниже
              меняет только демонстрационный статус в настройках.
            </p>
          </div>

          {error && <p className="form-error">{error}</p>}
          {message && (
            <p className="clinical-success-message">{message}</p>
          )}

          <div className="account-form__actions account-form__actions--split">
            <button className="button button--primary" type="submit">
              <Save size={15} />
              Сохранить устройство
            </button>

            <button
              className="button button--outline"
              type="button"
              aria-pressed={deviceConnected}
              onClick={handleConnectionToggle}
            >
              {deviceConnected ? <WifiOff size={15} /> : <Wifi size={15} />}
              {deviceConnected
                ? 'Отметить как отключённое'
                : 'Отметить как подключённое'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}