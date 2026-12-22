import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  children,
  size = 'medium',
}) {
  if (!open) {
    return null;
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <section className={`modal-card modal-card--${size}`} role="dialog" aria-modal="true">
        <button
          className="modal-close"
          type="button"
          aria-label="Закрыть"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        {children}
      </section>
    </div>
  );
}