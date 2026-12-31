const Wheel = ({ x, r = 13 }: { x: number; r?: number }) => (
  <g transform={`translate(${x} ${-r})`}>
    <circle r={r} fill="var(--navy)" />
    <circle r={r * 0.45} fill="var(--paper)" />
  </g>
);

/** Vehicles crossing the bridge. Shares the panorama's 1600 x 560 grid; each one stands on y = 0. */
export function Traffic() {
  return (
    <svg className="traffic" viewBox="0 0 1600 560" fill="var(--paper)" stroke="none">
      <g transform="translate(0 408) rotate(-2.005)">
        <g className="vehicle vehicle-truck" stroke="var(--navy)" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M0-96h168v80H0z" fill="var(--sun)" />
          <path d="M0-88h168M12-88v72M156-88v72" strokeWidth="1.5" />
          <g transform="translate(54 -84) scale(1.9)" stroke="none">
            <path d="M3 5h14l12 11H15z" fill="var(--white)" />
            <path d="M15 16h14L17 27H3z" fill="var(--navy)" />
          </g>
          <path d="M174-78h34c8 0 12 4 15 11l9 23 7 4v24h-65z" />
          <path d="M190-70h17c4 0 6 2 8 6l7 20h-32z" fill="var(--navy)" />
          <path d="M-4-16h246v6H-4z" fill="var(--navy)" />
          <path d="M232-34h7v8h-7z" fill="var(--sun)" strokeWidth="1.5" />
          <g stroke="none">
            <Wheel x={32} />
            <Wheel x={64} />
            <Wheel x={206} />
          </g>
        </g>
        <g className="vehicle vehicle-van" stroke="var(--navy)" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M0-14v-42c0-8 4-12 12-12h84c10 0 15 4 20 12l10 20 12 5v17z" />
          <path d="M1-34h125v9H1z" fill="var(--blue)" strokeWidth="1.5" />
          <path d="M10-60h20v18H10zM36-60h20v18H36zM62-60h20v18H62zM90-60h8c5 0 8 2 11 7l5 11H90z" fill="var(--navy)" />
          <path d="M20-68v-8h62v8" fill="var(--sun)" />
          <g stroke="none">
            <Wheel x={28} r={11} />
            <Wheel x={108} r={11} />
          </g>
        </g>
        <g className="vehicle vehicle-bike" stroke="var(--navy)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-4-56h30v28H-4z" fill="var(--sun)" />
          <path d="M8-26h28l10 6 12-4 6-14" fill="none" strokeWidth="6" />
          <path d="M32-28c-2-14 0-26 8-32l10 4-2 14 14 2" fill="var(--navy)" />
          <path d="M34-28l16 4-3 16" fill="none" strokeWidth="6" />
          <circle cx="46" cy="-68" r="8.5" />
          <path d="M46-70h9" strokeWidth="4" />
          <g stroke="none">
            <Wheel x={8} r={11} />
            <Wheel x={66} r={11} />
          </g>
        </g>
      </g>
    </svg>
  );
}
