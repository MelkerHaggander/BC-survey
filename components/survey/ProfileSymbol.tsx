import type { Profile } from "@/lib/survey";
const drawings: Record<Profile, React.ReactNode> = {
  observer: (
    <>
      <g transform="rotate(-25 48 40)">
        <path d="M17 33h18v14H17zm18-4h39v22H35zm39-5h7v32h-7z" />
      </g>
      <path d="M47 48v8m0 0L32 80m15-24 16 24M34 73h26" />
    </>
  ),
  explorer: (
    <>
      <circle cx="48" cy="48" r="32" />
      <path d="m60 31-6 23-19 12 7-24zM42 42l12 12M48 16v5m32 27h-5M48 80v-5m-32-27h5" />
    </>
  ),
  everyday: (
    <>
      <path d="m55 13-34 40h23l-5 30 36-45H51z" />
      <path d="M16 33h10m44 29h10M21 25l8 3m39 42 7 3" />
    </>
  ),
  mixer: (
    <>
      <path d="m27 28 40 14-30 27-10-41m40 14 6 30" />
      {[
        [26, 26],
        [69, 42],
        [36, 70],
        [74, 74],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={7} fill="var(--paper)" />
      ))}
    </>
  ),
};
export default function ProfileSymbol({ profile }: { profile: Profile }) {
  return (
    <svg
      aria-hidden="true"
      width="100"
      height="100"
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {drawings[profile]}
    </svg>
  );
}
