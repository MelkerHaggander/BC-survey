import { Brand } from "./Frame";

// Linjerna bygger en stiliserad iskristall för julmarknadens trycksak.
export default function Print() {
  return (
    <div className="print" aria-hidden="true">
      <div className="print-head">
        <Brand />
        <span>
          Julmarknad
          <br />
          2026
        </span>
      </div>
      <svg viewBox="0 0 300 300" fill="none" focusable="false">
        <defs>
          <pattern
            id="grid"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M12 0H0V12"
              stroke="#cbcbbf"
              strokeWidth=".55"
              fill="none"
            />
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
