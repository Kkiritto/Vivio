import { createContext, useContext, useEffect, useState } from 'react';

const AppContext = createContext(null);
const STORAGE_KEY = 'vivio-demo-state-v1';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function dateAt(dayOffset, hour, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function createDemoData() {
  const patients = [
    {
      id: 'patient-1',
      fullName: 'Мария К.',
      age: 28,
      goal: 'Страх высоты',
      status: 'ACTIVE',
      createdAt: dateAt(-25, 12),
    },
    {
      id: 'patient-2',
      fullName: 'Кетчупов Кириш Евгеньевич',
      age: 34,
      goal: 'Страх высоты',
      status: 'ACTIVE',
      createdAt: dateAt(-20, 12),
    },
    {
      id: 'patient-3',
      fullName: 'Шалахов Сергей Александрович',
      age: 31,
      goal: 'Страх высоты',
      status: 'ACTIVE',
      createdAt: dateAt(-18, 12),
    },
    {
      id: 'patient-4',
      fullName: 'Анна Петрова',
      age: 26,
      goal: 'Страх полётов',
      status: 'ACTIVE',
      createdAt: dateAt(-12, 12),
    },
    {
      id: 'patient-5',
      fullName: 'Ирина Соколова',
      age: 39,
      goal: 'Страх замкнутого пространства',
      status: 'ACTIVE',
      createdAt: dateAt(-8, 12),
    },
    {
      id: 'patient-6',
      fullName: 'Дмитрий Лебедев',
      age: 29,
      goal: 'Страх публичных выступлений',
      status: 'ACTIVE',
      createdAt: dateAt(-3, 12),
    },
  ];

  const sessions = [
    {
      id: 'session-planned-1',
      patientId: 'patient-1',
      patientName: 'Мария К.',
      scene: 'Мост',
      difficulty: 'Средняя',
      status: 'PLANNED',
      startTime: dateAt(0, 16),
      durationMinutes: 60,
      notes: [],
      pauses: [],
      sudLevels: [],
    },
    {
      id: 'session-planned-2',
      patientId: 'patient-2',
      patientName: 'Кетчупов Кириш Евгеньевич',
      scene: 'Балкон',
      difficulty: 'Низкая',
      status: 'PLANNED',
      startTime: dateAt(0, 17),
      durationMinutes: 60,
      notes: [],
      pauses: [],
      sudLevels: [],
    },
    {
      id: 'session-planned-3',
      patientId: 'patient-3',
      patientName: 'Шалахов Сергей Александрович',
      scene: 'Мост',
      difficulty: 'Средняя',
      status: 'PLANNED',
      startTime: dateAt(0, 18),
      durationMinutes: 60,
      notes: [],
      pauses: [],
      sudLevels: [],
    },
    {
      id: 'session-planned-4',
      patientId: 'patient-4',
      patientName: 'Анна Петрова',
      scene: 'Самолёт',
      difficulty: 'Низкая',
      status: 'PLANNED',
      startTime: dateAt(0, 19),
      durationMinutes: 60,
      notes: [],
      pauses: [],
      sudLevels: [],
    },
    {
      id: 'session-completed-1',
      patientId: 'patient-1',
      patientName: 'Мария К.',
      scene: 'Балкон',
      difficulty: 'Средняя',
      status: 'COMPLETED',
      startTime: dateAt(-5, 16),
      endTime: dateAt(-5, 17),
      durationMinutes: 60,
      sudBefore: 7,
      sudAfter: 2,
      notes: [
        {
          id: 'note-demo-1',
          text: 'Удалось восстановить спокойное дыхание. Тревога снизилась до 2.',
          createdAt: dateAt(-5, 16, 40),
        },
      ],
      pauses: [
        {
          id: 'pause-demo-1',
          type: 'NORMAL',
          startTime: dateAt(-5, 16, 25),
          endTime: dateAt(-5, 16, 30),
        },
      ],
      sudLevels: [
        {
          id: 'sud-demo-1',
          value: 7,
          status: 'BEFORE',
          time: dateAt(-5, 15, 55),
        },
        {
          id: 'sud-demo-2',
          value: 8,
          status: 'PEAK',
          time: dateAt(-5, 16, 25),
        },
        {
          id: 'sud-demo-3',
          value: 2,
          status: 'AFTER',
          time: dateAt(-5, 17),
        },
      ],
    },
  ];

  const hierarchies = {
    'patient-1': [
      {
        id: 'step-patient-1-1',
        stepOrder: 1,
        title: 'Подойти к балкону',
        scene: 'Балкон',
        difficulty: 2,
        expectedSud: 3,
        durationMinutes: 10,
        parameters: {
          heightMeters: 2,
          visibility: 'Хорошая',
          sound: 'Тихо',
          lighting: 'Дневное',
          weather: 'Ясно',
          movement: 'Медленно',
        },
      },
      {
        id: 'step-patient-1-2',
        stepOrder: 2,
        title: 'Пройти по мосту',
        scene: 'Мост',
        difficulty: 6,
        expectedSud: 7,
        durationMinutes: 10,
        parameters: {
          heightMeters: 20,
          visibility: 'Хорошая',
          sound: 'Умеренно',
          lighting: 'Дневное',
          weather: 'Ясно',
          movement: 'Обычно',
        },
      },
    ],
    'patient-2': [
      {
        id: 'step-patient-2-1',
        stepOrder: 1,
        title: 'Подойти к балкону',
        scene: 'Балкон',
        difficulty: 2,
        expectedSud: 3,
        durationMinutes: 10,
        parameters: {
          heightMeters: 2,
          visibility: 'Хорошая',
          sound: 'Тихо',
          lighting: 'Дневное',
          weather: 'Ясно',
          movement: 'Медленно',
        },
      },
      {
        id: 'step-patient-2-2',
        title: 'Выйти на балкон',
        stepOrder: 2,
        scene: 'Балкон',
        difficulty: 4,
        expectedSud: 5,
        durationMinutes: 10,
        parameters: {
          heightMeters: 5,
          visibility: 'Хорошая',
          sound: 'Умеренно',
          lighting: 'Дневное',
          weather: 'Ясно',
          movement: 'Медленно',
        },
      },
      {
        id: 'step-patient-2-3',
        stepOrder: 3,
        title: 'Пройти по мосту',
        scene: 'Мост',
        difficulty: 7,
        expectedSud: 7,
        durationMinutes: 15,
        parameters: {
          heightMeters: 20,
          visibility: 'Хорошая',
          sound: 'Умеренно',
          lighting: 'Дневное',
          weather: 'Ясно',
          movement: 'Обычно',
        },
      },
    ],
  };

  return {
    therapist: {
      fullName: 'Елена Смирнова',
      role: 'Терапевт',
      email: 'elena@vivio.ru',
    },
    patients,
    sessions,
    hierarchies,
    settings: {
      theme: 'light',
      deviceName: 'Oculus Quest 2',
      deviceConnected: false,
    },
  };
}

function loadData() {
  const demoData = createDemoData();

  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return demoData;
    }

    const parsedData = JSON.parse(savedData);

    if (!parsedData || typeof parsedData !== 'object') {
      return demoData;
    }

    return {
      ...demoData,
      ...parsedData,
      therapist: {
        ...demoData.therapist,
        ...(parsedData.therapist || {}),
      },
      patients: Array.isArray(parsedData.patients)
        ? parsedData.patients
        : demoData.patients,
      sessions: Array.isArray(parsedData.sessions)
        ? parsedData.sessions
        : demoData.sessions,
      hierarchies: {
        ...demoData.hierarchies,
        ...(parsedData.hierarchies || {}),
      },
      settings: {
        ...demoData.settings,
        ...(parsedData.settings || {}),
      },
    };
  } catch {
    return demoData;
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Приложение продолжит работать без сохранения в браузере.
    }
  }, [data]);

  function addPatient(formData) {
    const patient = {
      id: createId('patient'),
      fullName: formData.fullName.trim(),
      age: Number(formData.age) || null,
      goal: formData.goal.trim(),
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    setData((current) => ({
      ...current,
      patients: [patient, ...current.patients],
    }));

    return patient;
  }

  function updatePatient(patientId, changes) {
    setData((current) => ({
      ...current,
      patients: current.patients.map((patient) => {
        if (patient.id !== patientId) {
          return patient;
        }

        return {
          ...patient,
          ...changes,
          age:
            changes.age !== undefined
              ? Number(changes.age) || null
              : patient.age,
        };
      }),
    }));
  }

  function addSession(sessionData) {
    const now = new Date().toISOString();

    const session = {
      id: createId('session'),
      createdAt: now,
      startTime: now,
      endTime: null,
      durationMinutes: 0,
      notes: [],
      pauses: [],
      sudLevels: [],
      ...sessionData,
    };

    setData((current) => ({
      ...current,
      sessions: [session, ...current.sessions],
    }));

    return session;
  }

  function updateSession(sessionId, changes) {
    setData((current) => ({
      ...current,
      sessions: current.sessions.map((session) => {
        if (session.id !== sessionId) {
          return session;
        }

        const updatedChanges =
          typeof changes === 'function' ? changes(session) : changes;

        return {
          ...session,
          ...updatedChanges,
        };
      }),
    }));
  }

  function addSessionNote(sessionId, text) {
    const note = {
      id: createId('note'),
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    updateSession(sessionId, (session) => ({
      notes: [...(session.notes || []), note],
    }));

    return note;
  }

  function addSudLevel(sessionId, level) {
    const numberValue = Number(level.value);
    const value = Number.isFinite(numberValue)
      ? Math.min(10, Math.max(0, numberValue))
      : 0;

    const newLevel = {
      id: createId('sud'),
      value,
      status: level.status || 'IN_PROCESS',
      time: new Date().toISOString(),
    };

    updateSession(sessionId, (session) => {
      const changes = {
        sudLevels: [...(session.sudLevels || []), newLevel],
      };

      if (newLevel.status === 'BEFORE') {
        changes.sudBefore = value;
      }

      if (newLevel.status === 'AFTER') {
        changes.sudAfter = value;
      }

      return changes;
    });

    return newLevel;
  }

  function addSessionPause(sessionId, type) {
    const pause = {
      id: createId('pause'),
      type,
      startTime: new Date().toISOString(),
      endTime: null,
    };

    updateSession(sessionId, (session) => ({
      pauses: [...(session.pauses || []), pause],
    }));

    return pause;
  }

  function endSessionPause(sessionId, pauseId) {
    const endTime = new Date().toISOString();

    updateSession(sessionId, (session) => ({
      pauses: (session.pauses || []).map((pause) =>
        pause.id === pauseId && !pause.endTime
          ? { ...pause, endTime }
          : pause,
      ),
    }));
  }

  function finishSession(sessionId, sudAfter) {
    const endTime = new Date();
    const numberValue = Number(sudAfter);
    const afterValue = Number.isFinite(numberValue)
      ? Math.min(10, Math.max(0, numberValue))
      : null;

    updateSession(sessionId, (session) => {
      const startTime = new Date(session.startTime).getTime();
      const durationMinutes = Number.isFinite(startTime)
        ? Math.max(0, Math.round((endTime.getTime() - startTime) / 60000))
        : 0;

      const changes = {
        status: 'COMPLETED',
        endTime: endTime.toISOString(),
        durationMinutes,
      };

      if (afterValue !== null) {
        changes.sudAfter = afterValue;
        changes.sudLevels = [
          ...(session.sudLevels || []),
          {
            id: createId('sud'),
            value: afterValue,
            status: 'AFTER',
            time: endTime.toISOString(),
          },
        ];
      }

      return changes;
    });
  }

  function addHierarchyStep(patientId) {
    const step = {
      id: createId('step'),
      stepOrder: 1,
      title: 'Новая ступень',
      scene: 'Мост',
      difficulty: 1,
      expectedSud: 1,
      durationMinutes: 10,
      parameters: {
        heightMeters: 1,
        visibility: 'Хорошая',
        sound: 'Тихо',
        lighting: 'Дневное',
        weather: 'Ясно',
        movement: 'Медленно',
      },
    };

    setData((current) => {
      const currentSteps = current.hierarchies?.[patientId] || [];
      const newStep = {
        ...step,
        stepOrder: currentSteps.length + 1,
      };

      return {
        ...current,
        hierarchies: {
          ...current.hierarchies,
          [patientId]: [...currentSteps, newStep],
        },
      };
    });

    return step;
  }

  function updateHierarchyStep(patientId, stepId, changes) {
    setData((current) => {
      const currentSteps = current.hierarchies?.[patientId] || [];

      return {
        ...current,
        hierarchies: {
          ...current.hierarchies,
          [patientId]: currentSteps.map((step) => {
            if (step.id !== stepId) {
              return step;
            }

            return {
              ...step,
              ...changes,
              parameters: {
                ...step.parameters,
                ...(changes.parameters || {}),
              },
            };
          }),
        },
      };
    });
  }

  function deleteHierarchyStep(patientId, stepId) {
    setData((current) => {
      const currentSteps = current.hierarchies?.[patientId] || [];
      const remainingSteps = currentSteps
        .filter((step) => step.id !== stepId)
        .map((step, index) => ({
          ...step,
          stepOrder: index + 1,
        }));

      return {
        ...current,
        hierarchies: {
          ...current.hierarchies,
          [patientId]: remainingSteps,
        },
      };
    });
  }

  function reorderHierarchySteps(patientId, orderedIds) {
    setData((current) => {
      const currentSteps = current.hierarchies?.[patientId] || [];
      const stepsById = new Map(
        currentSteps.map((step) => [step.id, step]),
      );

      const orderedSteps = orderedIds
        .map((id) => stepsById.get(id))
        .filter(Boolean);

      const remainingSteps = currentSteps.filter(
        (step) => !orderedIds.includes(step.id),
      );

      return {
        ...current,
        hierarchies: {
          ...current.hierarchies,
          [patientId]: [...orderedSteps, ...remainingSteps].map(
            (step, index) => ({
              ...step,
              stepOrder: index + 1,
            }),
          ),
        },
      };
    });
  }

  function updateTherapist(changes) {
    setData((current) => ({
      ...current,
      therapist: {
        ...current.therapist,
        ...changes,
      },
    }));
  }

  function updateSettings(changes) {
    setData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ...changes,
      },
    }));
  }

  const value = {
    ...data,
    addPatient,
    updatePatient,
    addSession,
    updateSession,
    addSessionNote,
    addSudLevel,
    addSessionPause,
    endSessionPause,
    finishSession,
    addHierarchyStep,
    updateHierarchyStep,
    deleteHierarchyStep,
    reorderHierarchySteps,
    updateTherapist,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppData должен использоваться внутри AppProvider');
  }

  return context;
}