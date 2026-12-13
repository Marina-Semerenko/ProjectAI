import { useEffect, useRef } from 'react'

// A field is shown only when it has a real value: not missing, not null,
// and not an empty or whitespace-only string.
function hasValue(value) {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim() !== ''
  return true
}

function CharacterModal({ character, onClose }) {
  const dialogRef = useRef(null)
  const pressedOnBackdrop = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    // Fires for the close button, the backdrop click and Esc.
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [onClose])

  // True only for a pointer on the backdrop: the event hits the dialog element
  // itself (not its content) and lies outside the dialog box. This excludes
  // the dialog's border and scrollbar, which are inside the box.
  function isOnBackdrop(event) {
    const dialog = dialogRef.current
    if (event.target !== dialog) return false
    const box = dialog.getBoundingClientRect()
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
  }

  function handleDialogPointerDown(event) {
    pressedOnBackdrop.current = isOnBackdrop(event)
  }

  function handleDialogClick(event) {
    // Close only when both the press and the release were on the backdrop,
    // so a text selection dragged out of the dialog does not close it.
    const shouldClose = pressedOnBackdrop.current && isOnBackdrop(event)
    pressedOnBackdrop.current = false
    if (shouldClose) dialogRef.current.close()
  }

  const { name, image, status, species, gender, origin, location, episode } = character
  const episodeCount = Array.isArray(episode) && episode.length > 0 ? episode.length : null

  const rows = [
    ['Статус', status],
    ['Вид', species],
    ['Стать', gender],
    ['Походження', origin?.name],
    ['Поточна локація', location?.name],
    ['Кількість епізодів', episodeCount],
  ].filter(([, value]) => hasValue(value))

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={hasValue(name) ? 'modal-title' : undefined}
      aria-label={hasValue(name) ? undefined : 'Дані персонажа'}
      onPointerDown={handleDialogPointerDown}
      onClick={handleDialogClick}
    >
      <div className="modal__body">
        <button
          type="button"
          className="modal__close"
          aria-label="Закрити"
          onClick={() => dialogRef.current.close()}
        >
          ×
        </button>

        {hasValue(image) && (
          <img
            className="modal__image"
            src={image}
            alt={hasValue(name) ? name : ''}
            width="300"
            height="300"
          />
        )}

        {hasValue(name) && (
          <h2 id="modal-title" className="modal__title">
            {name}
          </h2>
        )}

        {rows.length > 0 && (
          <dl className="modal__details">
            {rows.map(([label, value]) => (
              <div key={label} className="modal__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </dialog>
  )
}

export default CharacterModal
