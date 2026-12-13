function CharacterCard({ name, image, onSelect }) {
  return (
    <li className="card">
      <button type="button" className="card__button" onClick={onSelect}>
        <img
          className="card__image"
          src={image}
          alt=""
          width="300"
          height="300"
          loading="lazy"
        />
        <span className="card__name">{name}</span>
      </button>
    </li>
  )
}

export default CharacterCard
