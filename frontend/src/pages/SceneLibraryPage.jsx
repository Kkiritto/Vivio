import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Clock3,
  Mountain,
  Plane,
  Search,
  Sparkles,
  Trees,
  Waves,
  Wind,
} from 'lucide-react';

import '../styles/scenes-page.scss';

const SCENES = [
  {
    id: 'bridge',
    name: 'Мост',
    category: 'exposure',
    icon: Mountain,
    tone: 'bridge',
    description:
      'Постепенное привыкание к высоте и нахождению на мосту. Параметры среды можно менять по мере готовности пациента.',
    duration: '5–30 минут',
    difficulty: 'Настраиваемая',
    tags: ['Высота', 'Открытое пространство'],
    details: [
      'Регулируемая высота и ширина моста',
      'Настраиваемые погода, видимость и ветер',
      'Изменение скорости движения',
    ],
  },
  {
    id: 'balcony',
    name: 'Балкон',
    category: 'exposure',
    icon: Building2,
    tone: 'balcony',
    description:
      'Сцена для постепенной работы со страхом высоты: от наблюдения из помещения до выхода на балкон.',
    duration: '5–25 минут',
    difficulty: 'Настраиваемая',
    tags: ['Высота', 'Балкон'],
    details: [
      'Высота балкона и расстояние до края',
      'Возможность оставаться внутри помещения',
      'Регулируемые погодные условия',
    ],
  },
  {
    id: 'airplane',
    name: 'Самолёт',
    category: 'exposure',
    icon: Plane,
    tone: 'airplane',
    description:
      'Виртуальный полёт с возможностью постепенно знакомиться с салоном, взлётом и другими этапами полёта.',
    duration: '10–40 минут',
    difficulty: 'Настраиваемая',
    tags: ['Полёт', 'Замкнутое пространство'],
    details: [
      'Сцена салона самолёта',
      'Настраиваемые этапы полёта',
      'Уровень шума и движение кабины',
    ],
  },
  {
    id: 'elevator',
    name: 'Лифт',
    category: 'exposure',
    icon: Building2,
    tone: 'elevator',
    description:
      'Практика пребывания в лифте с постепенным изменением продолжительности поездки и количества людей.',
    duration: '3–20 минут',
    difficulty: 'Настраиваемая',
    tags: ['Замкнутое пространство', 'Лифт'],
    details: [
      'Настраиваемая продолжительность поездки',
      'Выбор количества людей в лифте',
      'Возможность остановки на разных этажах',
    ],
  },
  {
    id: 'audience',
    name: 'Выступление перед аудиторией',
    category: 'exposure',
    icon: Sparkles,
    tone: 'audience',
    description:
      'Сцена для постепенной практики публичных выступлений перед небольшой или большой аудиторией.',
    duration: '5–30 минут',
    difficulty: 'Настраиваемая',
    tags: ['Выступление', 'Социальная тревожность'],
    details: [
      'Размер аудитории',
      'Реакции и поведение слушателей',
      'Возможность выступить с подготовленным текстом',
    ],
  },
  {
    id: 'forest',
    name: 'Тихий лес',
    category: 'relaxation',
    icon: Trees,
    tone: 'forest',
    description:
      'Спокойная природная обстановка для отдыха, заземления и восстановления после экспозиционного упражнения.',
    duration: '5–30 минут',
    difficulty: 'Низкая',
    tags: ['Природа', 'Спокойная обстановка'],
    details: [
      'Звуки леса и природы',
      'Мягкое освещение',
      'Подходит для спокойного дыхательного упражнения',
    ],
  },
  {
    id: 'seaside',
    name: 'Морской берег',
    category: 'relaxation',
    icon: Waves,
    tone: 'seaside',
    description:
      'Расслабляющая сцена у воды с мягким звуком волн и возможностью сделать перерыв между упражнениями.',
    duration: '5–30 минут',
    difficulty: 'Низкая',
    tags: ['Природа', 'Звуки волн'],
    details: [
      'Звук волн регулируемой громкости',
      'Настраиваемое время суток',
      'Подходит для восстановления и релаксации',
    ],
  },
  {
    id: 'breathing',
    name: 'Дыхательная пауза',
    category: 'relaxation',
    icon: Wind,
    tone: 'breathing',
    description:
      'Нейтральное пространство для короткой передышки и дыхательного упражнения в комфортном темпе.',
    duration: '2–15 минут',
    difficulty: 'Низкая',
    tags: ['Дыхание', 'Пауза'],
    details: [
      'Визуальная подсказка для дыхания',
      'Спокойная цветовая среда',
      'Продолжительность выбирает специалист',
    ],
  },
];

const FILTERS = [
  { id: 'all', label: 'Все сцены' },
  { id: 'relaxation', label: 'Релаксация' },
  { id: 'exposure', label: 'Экспозиция' },
];

function getCategoryLabel(category) {
  return category === 'relaxation' ? 'Релаксация' : 'Экспозиция';
}

export default function SceneLibraryPage() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedSceneId, setExpandedSceneId] = useState(null);

  const visibleScenes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('ru-RU');

    return SCENES.filter((scene) => {
      const matchesCategory =
        activeFilter === 'all' || scene.category === activeFilter;

      if (!matchesCategory) return false;
      if (!query) return true;

      const searchableText = [
        scene.name,
        scene.description,
        getCategoryLabel(scene.category),
        ...scene.tags,
        ...scene.details,
      ]
        .join(' ')
        .toLocaleLowerCase('ru-RU');

      return searchableText.includes(query);
    });
  }, [activeFilter, search]);

  function toggleSceneDetails(sceneId) {
    setExpandedSceneId((currentId) =>
      currentId === sceneId ? null : sceneId,
    );
  }

  return (
    <main className="scenes-page">
      <header className="scenes-page__header">
        <div>
          <span className="scenes-page__eyebrow">Каталог возможностей</span>
          <h1>Библиотека сцен</h1>
          <p>
            Просматривайте сцены и их параметры для подготовки терапевтической
            сессии.
          </p>
        </div>

        <div className="scenes-page__count">
          <strong>{visibleScenes.length}</strong>
          <span>сцен в каталоге</span>
        </div>
      </header>

      <section className="scenes-library-panel">
        <div className="scenes-toolbar">
          <div
            className="scenes-filters"
            role="tablist"
            aria-label="Фильтр сцен"
          >
            {FILTERS.map((filter) => (
              <button
                className={`scenes-filters__button ${
                  activeFilter === filter.id
                    ? 'scenes-filters__button--active'
                    : ''
                }`}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.id}
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <label className="scenes-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по сценам"
              aria-label="Поиск по сценам"
            />
          </label>
        </div>

        {visibleScenes.length > 0 ? (
          <div className="scenes-grid">
            {visibleScenes.map((scene) => {
              const SceneIcon = scene.icon;
              const isExpanded = expandedSceneId === scene.id;

              return (
                <article className="scene-card" key={scene.id}>
                  <div
                    className={`scene-card__visual scene-card__visual--${scene.tone}`}
                    aria-hidden="true"
                  >
                    <span className="scene-card__visual-icon">
                      <SceneIcon size={27} strokeWidth={1.7} />
                    </span>

                    <span
                      className={`scene-card__category scene-card__category--${scene.category}`}
                    >
                      {getCategoryLabel(scene.category)}
                    </span>
                  </div>

                  <div className="scene-card__body">
                    <div className="scene-card__heading">
                      <h2>{scene.name}</h2>
                    </div>

                    <p className="scene-card__description">
                      {scene.description}
                    </p>

                    <div className="scene-card__meta">
                      <span>
                        <Clock3 size={14} />
                        {scene.duration}
                      </span>
                      <span>{scene.difficulty}</span>
                    </div>

                    <div className="scene-card__tags">
                      {scene.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>

                    <button
                      className="scene-card__details-button"
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`scene-details-${scene.id}`}
                      onClick={() => toggleSceneDetails(scene.id)}
                    >
                      {isExpanded ? 'Скрыть параметры' : 'Параметры сцены'}
                      <ChevronDown
                        size={15}
                        className={isExpanded ? 'is-rotated' : ''}
                      />
                    </button>

                    {isExpanded && (
                      <div
                        className="scene-card__details"
                        id={`scene-details-${scene.id}`}
                      >
                        <strong>Доступные настройки</strong>
                        <ul>
                          {scene.details.map((detail) => (
                            <li key={detail}>{detail}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="scenes-empty">
            <Search size={25} />
            <h2>Сцены не найдены</h2>
            <p>Измените поисковый запрос или выберите другую категорию.</p>
            {(search || activeFilter !== 'all') && (
              <button
                className="button button--outline"
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveFilter('all');
                }}
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        )}

        <p className="scenes-library-note">
          Каталог демонстрационный. Подключение сцен к VR-оборудованию пока не
          выполняется.
        </p>
      </section>
    </main>
  );
}