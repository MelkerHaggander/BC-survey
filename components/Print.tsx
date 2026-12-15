// Linjerna bygger en stiliserad iskristall för julmarknadens trycksak.
export default function Print() {
  return (
    <div className="print" aria-hidden="true">
      <div className="print-head">
        <b>BC / 26</b>
        <span>JULMARKNAD</span>
      </div>
      <svg viewBox="0 0 300 300" fill="none" focusable="false">
        <defs>
          <pattern
            id="grid"
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="7.5" cy="7.5" r=".8" fill="#777" />
          </pattern>
        </defs>
        <rect width="300" height="300" fill="url(#grid)" />
        <g transform="translate(150 150)" stroke="currentColor" strokeWidth="2">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={"rotate(" + i * 60 + ")"}>
              {Array.from({ length: 9 }, (_, j) => (
                <path
                  key={j}
                  d={`M0 ${-18 - j * 10} l${23 + j} -${14 + j * 1.6} M0 ${-18 - j * 10} l-${23 + j} -${14 + j * 1.6}`}
                />
              ))}
              <path d="M0 0V-125" />
            </g>
          ))}
        </g>
      </svg>
      <div className="tear" />
      <div className="print-foot">
        <b>Vilken AI-typ är du?</b>
        <i />
      </div>
    </div>
  );
}
