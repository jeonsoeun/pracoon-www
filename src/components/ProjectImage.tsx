import Image from "next/image";

type Props = {
  src?: string;
  alt: string;
  /** Short code shown on the placeholder until a real image exists */
  code: string;
  className?: string;
  sizes?: string;
  tone?: "light" | "dark";
  priority?: boolean;
  /** cover (default) fills the frame and may crop; contain shows the whole picture */
  fit?: "cover" | "contain";
};

/**
 * Image slot. Without `src` it renders a hatched placeholder with the project code,
 * so every layout keeps its real proportions until images are added to /public/projects.
 */
export function ProjectImage({ src, alt, code, className = "", sizes = "50vw", tone = "light", priority, fit = "cover" }: Props) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={fit === "contain" ? "object-contain" : "object-cover"} />
      </div>
    );
  }

  const dark = tone === "dark";
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative grid place-items-center overflow-hidden ${
        dark ? "bg-inv-surface text-inv-muted" : "bg-surface text-muted"
      } ${className}`}
      style={{
        backgroundImage: `repeating-linear-gradient(135deg, ${
          dark ? "rgb(255 255 255 / 0.04)" : "rgb(0 0 0 / 0.035)"
        } 0 1px, transparent 1px 12px)`,
      }}
    >
      <span className="font-mono text-xs tracking-[0.2em] uppercase select-none">{code}</span>
    </div>
  );
}
