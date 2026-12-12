function CharacterCard({ name, image }) {
  return (
    <li className="card">
      <img
        className="card__image"
        src={image}
        alt={name}
        width="300"
        height="300"
        loading="lazy"
      />
      <h2 className="card__name">{name}</h2>
    </li>
  )
}

export default CharacterCard
