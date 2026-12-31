import { site } from "@/content/site";

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M3 5h14l12 11H15z" fill="var(--orange)" />
      <path d="M15 16h14L17 27H3z" fill="currentColor" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      {site.name}
    </span>
  );
}
