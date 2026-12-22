import {
  Activity,
  AlertTriangle,
  BookOpen,
  CircleHelp,
  Pause,
  ShieldCheck,
} from 'lucide-react';

import '../styles/profile-settings-help.scss';

const FAQ_ITEMS = [
  {
    question: 'Как подготовить новую сессию?',
    answer:
      'Откройте карточку пациента, проверьте цель терапии и подготовленную иерархию страхов. Затем выберите сцену, сложность и зафиксируйте исходный уровень SUD перед началом упражнения.',
  },
  {
    question: 'Чем обычная пауза отличается от экстренной?',
    answer:
      'Обычная пауза предназначена для короткого перерыва: ход упражнения приостанавливается. Экстренная пауза нужна, если пациенту требуется немедленно прекратить экспозицию и перейти в безопасное состояние. Следуйте клиническому протоколу и договорённостям с пациентом.',
  },
  {
    question: 'Что означает оценка SUD?',
    answer:
      'SUD — субъективная оценка интенсивности тревоги по шкале от 0 до 10. Ноль означает отсутствие тревоги, а 10 — максимально сильную тревогу по ощущению пациента. Оценка помогает отслеживать динамику, но не заменяет клиническую оценку специалиста.',
  },
  {
    question: 'Подключается ли приложение к VR-шлему?',
    answer:
      'На текущем этапе интерфейс демонстрационный: реальные VR-сцены и соединение с VR-устройствами ещё не подключены. Статус устройства в настройках также является демонстрационным.',
  },
  {
    question: 'Где сохраняются данные приложения?',
    answer:
      'В текущей демонстрационной версии данные хранятся локально в браузере на этом устройстве. Синхронизация с сервером и резервное копирование пока не подключены.',
  },
];

export default function HelpPage() {
  return (
    <main className="account-page help-page">
      <header className="account-page__header">
        <div>
          <span className="account-page__eyebrow">Поддержка</span>
          <h1>Помощь</h1>
          <p>
            Краткая инструкция по подготовке и проведению сессий в VIVIO.
          </p>
        </div>
      </header>

      <section className="help-notice">
        <AlertTriangle size={19} />
        <div>
          <strong>Демонстрационная версия</strong>
          <p>
            VR-сцены, подключение шлема и серверная синхронизация пока не
            реализованы. Не используйте демонстрационные данные для ведения
            реальных медицинских записей.
          </p>
        </div>
      </section>

      <section className="account-card">
        <div className="account-card__heading">
          <div>
            <h2>Основные шаги</h2>
            <p>Общий порядок работы с терапевтической сессией.</p>
          </div>
        </div>

        <div className="help-steps">
          <article className="help-step">
            <span className="help-step__number">01</span>
            <div className="help-step__icon">
              <BookOpen size={19} />
            </div>
            <h3>Подготовьте сессию</h3>
            <p>
              Выберите пациента, ознакомьтесь с целью терапии и подготовьте
              ступень иерархии, сцену и уровень сложности.
            </p>
          </article>

          <article className="help-step">
            <span className="help-step__number">02</span>
            <div className="help-step__icon">
              <Activity size={19} />
            </div>
            <h3>Отслеживайте состояние</h3>
            <p>
              Зафиксируйте SUD до упражнения, при необходимости добавляйте
              оценки во время сессии и заметки специалиста.
            </p>
          </article>

          <article className="help-step">
            <span className="help-step__number">03</span>
            <div className="help-step__icon">
              <Pause size={19} />
            </div>
            <h3>Используйте паузы</h3>
            <p>
              При необходимости приостановите упражнение. Для экстренной
              ситуации используйте согласованный с пациентом план безопасности.
            </p>
          </article>

          <article className="help-step">
            <span className="help-step__number">04</span>
            <div className="help-step__icon">
              <ShieldCheck size={19} />
            </div>
            <h3>Завершите и сохраните итог</h3>
            <p>
              После сессии зафиксируйте итоговый SUD, добавьте наблюдения и
              просмотрите историю и график динамики.
            </p>
          </article>
        </div>
      </section>

      <section className="help-two-column">
        <article className="account-card help-info-card">
          <div className="help-info-card__icon">
            <Activity size={19} />
          </div>

          <h2>Шкала SUD</h2>
          <p>
            Попросите пациента оценить уровень тревоги по собственной шкале от
            0 до 10.
          </p>

          <div className="sud-scale">
            <div>
              <strong>0–2</strong>
              <span>Низкая тревога</span>
            </div>
            <div>
              <strong>3–6</strong>
              <span>Умеренная тревога</span>
            </div>
            <div>
              <strong>7–10</strong>
              <span>Высокая тревога</span>
            </div>
          </div>

          <p className="help-small-note">
            Используйте оценки как субъективное наблюдение, а не как
            самостоятельный диагноз.
          </p>
        </article>

        <article className="account-card help-info-card">
          <div className="help-info-card__icon help-info-card__icon--warning">
            <ShieldCheck size={19} />
          </div>

          <h2>Безопасность</h2>
          <ul className="help-safety-list">
            <li>Заранее обсудите с пациентом ход упражнения и возможность остановки.</li>
            <li>Согласуйте способ попросить о паузе.</li>
            <li>Не повышайте сложность без оценки состояния пациента.</li>
            <li>При ухудшении самочувствия следуйте профессиональному протоколу.</li>
          </ul>
        </article>
      </section>

      <section className="account-card help-faq">
        <div className="account-card__heading">
          <div>
            <h2>Частые вопросы</h2>
            <p>Нажмите на вопрос, чтобы прочитать ответ.</p>
          </div>
          <CircleHelp size={20} className="help-faq__icon" />
        </div>

        <div className="help-faq__list">
          {FAQ_ITEMS.map((item) => (
            <details className="help-faq__item" key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}