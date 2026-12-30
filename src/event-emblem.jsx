const emblems = {
  hextech: <>
    <path d="M60 4 108 32 108 88 60 116 12 88 12 32Z" fill="#15242c"/>
    <path d="M60 4 108 32 93 41 60 21 27 41 12 32Z M60 116 12 88 27 79 60 99 93 79 108 88Z" fill="#67dfdf"/>
    <path d="M12 32 27 41 27 79 12 88Z M93 41 108 32 108 88 93 79Z" fill="#287c93"/>
    <path d="M60 21 84 54 60 99 36 54Z" fill="#67dfdf"/>
    <path d="M60 21 60 61 36 54Z" fill="#edfffa"/>
    <path d="M60 61 84 54 60 99Z" fill="#155674"/>
  </>,
  nexus: <>
    <path d="M60 11 84 46 60 107 36 46Z" fill="#70361e"/>
    <path d="M60 11 84 46 60 58 36 46Z" fill="#ffd6a8"/>
    <path d="M60 11 60 58 84 46Z" fill="#e68643"/>
    <path d="M60 107 3 19 39 36Z M60 107 117 19 81 36Z" fill="#ffb267"/>
    <path d="M3 19 46 77 19 61Z M117 19 74 77 101 61Z M60 107 16 77 32 78Z M60 107 104 77 88 78Z" fill="#b14e28"/>
  </>,
  void: <>
    <path d="M58 6 16 72 46 113 4 64Z M62 114 104 48 74 7 116 56Z" fill="#7752e2"/>
    <path d="M58 6 16 72 22 42Z M62 114 104 48 98 78Z" fill="#eedfff"/>
    <path d="M22 68 78 19 60 52 98 52 42 101 60 68Z" fill="#bb98ff"/>
    <path d="M22 68 60 52 78 19Z M98 52 60 68 42 101Z" fill="#6143b5"/>
  </>,
}

export function Emblem({ id }) {
  return <svg className="event-emblem" viewBox="0 0 120 120" aria-hidden="true">
    {emblems[id]}
  </svg>
}
