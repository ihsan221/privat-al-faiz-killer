const LINE = '#4a2a14'

const beard = (
  <g fill="#fff" stroke={LINE} strokeWidth="5">
    <path d="M60 116c0 40 12 74 40 90 28-16 40-50 40-90-8 16-22 24-40 24s-32-8-40-24z" />
    <path d="M86 160c2 12 6 22 14 30M114 158c0 10-2 18-6 24" strokeWidth="3" />
    <path d="M54 66q14-14 32-4M146 66q-14-14-32-4" strokeWidth="9" stroke="#fff" />
  </g>
)

/** Kostum kancil untuk tiap level, urut dari Pemula sampai Puh Sepuh. */
const costumes = [
  // Pemula: tunas yang baru tumbuh
  <g key="tunas" stroke={LINE} strokeWidth="5">
    <path d="M100 32V6" />
    <path d="M100 8C86 10 74 0 74-14c16 0 26 8 26 22zM100 8c14 2 26-8 26-22-16 0-26 8-26 22z" fill="#5fbf4a" />
  </g>,
  // Anak Bawang: bawang merah di kepala
  <g key="bawang" stroke={LINE} strokeWidth="5">
    <path d="M100-22c2 12 30 16 30 36 0 14-14 20-30 20S70 28 70 14c0-20 28-24 30-36z" fill="#c2578f" />
    <path d="M92 0c-8 8-10 20-4 32M108 0c8 8 10 20 4 32" strokeWidth="3" />
  </g>,
  // Mulai Nyambung: lampu menyala
  <g key="lampu" stroke={LINE} strokeWidth="5">
    <path d="M100-20c13 0 20 9 20 19 0 9-8 13-9 21H89c-1-8-9-12-9-21 0-10 7-19 20-19z" fill="#ffe066" />
    <path d="M89 20h22v10H89z" fill="#b9c4c9" />
    <path d="M64-6l-9-3M136-6l9-3" />
  </g>,
  // Lumayan Jago: ikat kepala
  <g key="ikat" stroke={LINE} strokeWidth="5">
    <path d="M147 56l24-8-6 16 10 12-28-6z" fill="#d6402f" />
    <path d="M51 58q49-22 98 0v14q-49-22-98 0z" fill="#d6402f" />
    <circle cx="100" cy="54" r="5" fill="#fff" stroke="none" />
  </g>,
  // Jagoan: kacamata hitam
  <g key="kacamata" stroke="#111b20" strokeWidth="5">
    <path d="M44 76h112" />
    <path d="M50 74h42v14c0 12-9 18-21 18s-21-6-21-18zM108 74h42v14c0 12-9 18-21 18s-21-6-21-18z" fill="#1d2b32" />
    <path d="M60 94l12-13M118 94l12-13" stroke="#fff" strokeWidth="4" />
  </g>,
  // Suhu: caping
  <g key="caping" stroke={LINE} strokeWidth="5">
    <path d="M100-22L176 50q-76 26-152 0z" fill="#e8c77a" />
    <path d="M100-20L74 58M100-20l26 78M54 24q46 16 92 0" strokeWidth="3" />
  </g>,
  // Sepuh: janggut dan alis putih
  <g key="janggut">{beard}</g>,
  // Puh Sepuh: janggut dan mahkota
  <g key="mahkota">
    {beard}
    <path d="M62 40L54-10l26 20 20-30 20 30 26-20-8 50q-38-16-76 0z" fill="#ffca2e" stroke={LINE} strokeWidth="5" />
    <circle cx="100" cy="16" r="6" fill="#d6402f" />
  </g>,
]

export const Costume = ({ level }: { level: number }) => costumes[level]
