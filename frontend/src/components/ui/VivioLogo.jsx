import vivioMark from '../../assets/vivio-mark.svg';

export default function VivioLogo({ iconOnly = false }) {
  return (
    <div className={`vivio-logo ${iconOnly ? 'vivio-logo--icon-only' : ''}`}>
      <img
        className="vivio-logo__icon"
        src={vivioMark}
        alt={iconOnly ? 'VIVIO' : ''}
      />

      {!iconOnly && <span className="vivio-logo__word">VIVIO</span>}
    </div>
  );
}