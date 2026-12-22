import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

import PatientFormModal from '../components/PatientFormModal.jsx';
import { useAppData } from '../context/AppContext.jsx';

function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export default function PatientsPage() {
  const { patients, addPatient } = useAppData();

  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    return patients.filter((patient) => {
      if (patient.status === 'ARCHIVED') {
        return false;
      }

      const fullName = patient.fullName.toLowerCase();
      const goal = (patient.goal || '').toLowerCase();

      return fullName.includes(query) || goal.includes(query);
    });
  }, [patients, search]);

  return (
    <>
      <section className="patients-panel">
        <div className="patients-panel__header">
          <div>
            <h1>Список пациентов</h1>
            <span>{filteredPatients.length} карточек</span>
          </div>

          <div className="patients-panel__tools">
            <label className="search-box search-box--wide">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Найти пациента"
                aria-label="Найти пациента"
              />
            </label>

            <button
              className="button button--primary"
              type="button"
              onClick={() => setIsAddModalOpen(true)}
            >
              <UserPlus size={16} />
              <span>Добавить пациента</span>
            </button>
          </div>
        </div>

        <div className="patients-list">
          {filteredPatients.map((patient) => (
            <Link
              className="patient-list-row"
              to={`/patients/${patient.id}`}
              key={patient.id}
            >
              <span className="patient-avatar patient-avatar--large">
                {getInitials(patient.fullName)}
              </span>

              <span className="patient-list-row__text">
                <strong>{patient.fullName}</strong>
                <span>{patient.goal || 'Цель терапии не указана'}</span>
              </span>

              <span className="patient-list-row__arrow">Открыть&nbsp; →</span>
            </Link>
          ))}

          {filteredPatients.length === 0 && (
            <div className="empty-state">
              <strong>Пациенты не найдены</strong>
              <span>
                Измените запрос или добавьте новую карточку пациента.
              </span>
            </div>
          )}
        </div>
      </section>

      <PatientFormModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={addPatient}
      />
    </>
  );
}