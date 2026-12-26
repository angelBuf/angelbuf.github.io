const TOOLS = ['Illustrator', 'Photoshop', 'InDesign', 'Figma', 'Canva', 'CapCut', 'Procreate']

export default function Tools() {
  return (
    <ul className="tools">
      {TOOLS.map((name) => (
        <li key={name}>
          <img src={`${import.meta.env.BASE_URL}tools/${name.toLowerCase()}.webp`} width="160" height="160" alt="" loading="lazy" decoding="async" />
          {name}
        </li>
      ))}
    </ul>
  )
}
