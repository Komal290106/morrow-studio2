import type { JSX } from "react";

/**
 * Original pixel-art icons, drawn as inline SVG grids (no external assets,
 * nothing copyrighted). Every icon uses the CRT palette: amber phosphor,
 * readable green, secondary amber and near-black.
 */

type IconProps = { className?: string };

const PX = 4; // one "pixel" in SVG units

function PixelGrid({
  size,
  pixels,
  className,
}: {
  size: number;
  pixels: string[];
  className?: string;
}) {
  const rects: JSX.Element[] = [];
  pixels.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const fill =
        ch === "a"
          ? "var(--amber-phosphor)"
          : ch === "g"
            ? "var(--readable-green)"
            : ch === "d"
              ? "var(--secondary-amber)"
              : "#0a0a08";
      rects.push(
        <rect key={`${x}-${y}`} x={x * PX} y={y * PX} width={PX} height={PX} fill={fill} />,
      );
    }
  });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${size * PX} ${size * PX}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rects}
    </svg>
  );
}

const MAP = {
  a: "var(--amber-phosphor)",
  g: "var(--readable-green)",
  d: "var(--secondary-amber)",
  k: "#0a0a08",
};

export function ComputerIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        "a......a.",
        "a.kkkk.a.",
        "a.kggk.a.",
        "a.kkkk.a.",
        "a......a.",
        ".aaaaaa..",
        "..aaa....",
        ".aaaaaaa.",
        "aaaaaaaa.",
      ]}
    />
  );
}

export function FolderIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "ddd......",
        "daaaaaa..",
        "aaaaaaaa.",
        "a.ka.ka..",
        "aaaaaaaa.",
        "a.ka.ka..",
        "aaaaaaaa.",
        "aaaaaaaa.",
        "aaaaaaaa.",
        "aaaaaaaa.",
      ]}
    />
  );
}

export function FileIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        ".a....aa.",
        ".a.ka.ka.",
        ".a....aa.",
        ".a.ka.ka.",
        ".a....aa.",
        ".a.ka.aa.",
        ".a....aa.",
        ".aaaaaaa.",
        ".........",
      ]}
    />
  );
}

export function GameIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "..aaaa..",
        ".a....a.",
        "a.g..g.a",
        "a.g..g.a",
        "a.aa.aa.",
        "a......a",
        "a.ka.ka.",
        ".a....a.",
        "..aaaa..",
        "........",
      ]}
    />
  );
}

export function BinIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "..aaaa..",
        ".aaaaaa.",
        "aaaaaaaa",
        "a.ka.ka.",
        "a.ka.ka.",
        "a.ka.ka.",
        ".a.ka.a.",
        ".a.ka.a.",
        "..aaaa..",
        "........",
      ]}
    />
  );
}

export function FloppyIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "aaaaaaa.",
        "a.....a.",
        "a.kkk.a.",
        "a.k.k.a.",
        "a.kkk.a.",
        "a.....a.",
        "a.kkkka.",
        "a.....a.",
        "aaaaaaa.",
        "........",
      ]}
    />
  );
}

export function HelpIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "..aaaa..",
        ".a....a.",
        "a..kk.a.",
        "a.k..k.",
        "a...k..",
        "a..k...",
        "a......",
        "a..k...",
        ".a....a.",
        "..aaaa..",
      ]}
    />
  );
}

export function WarningIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "....aa....",
        "...a..a...",
        "...a..a...",
        "..a....a..",
        "..a.ka.a..",
        ".a..kk..a.",
        ".a.kkkk.a.",
        "aaaaaaaaaa",
        "...aaaa...",
        "..........",
      ]}
    />
  );
}

export function KeyIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaa....",
        "a....a...",
        "a....a...",
        ".aaaa....",
        "...a.....",
        "...a.....",
        "...a.aa..",
        "...a..a..",
        "...aaa...",
        ".........",
      ]}
    />
  );
}

export function FolderLockedIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        "ddd..aa..",
        "daaaaaaa.",
        "aaaaaaa.a",
        "a.ka.ka.a",
        "aaaaaaa.a",
        "a.ka.ka.a",
        "aaaaaaa.a",
        "aaaaaaa.a",
        "aaaaaaaaa",
        ".........",
      ]}
    />
  );
}

export function TextFileIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        ".a....aa.",
        ".a.ka.ka.",
        ".a....aa.",
        ".a.ka.ka.",
        ".a....aa.",
        ".a.ka.aa.",
        ".a....aa.",
        ".aaaaaaa.",
        ".........",
      ]}
    />
  );
}

export function ImageIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        ".a....aa.",
        ".a.g..aa.",
        ".a.g.g.a.",
        ".a..gg.a.",
        ".a.ggg.aa",
        ".a......a",
        ".a......a",
        ".aaaaaaa.",
        ".........",
      ]}
    />
  );
}

export function HtmlIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        ".a....aa.",
        ".a.kk.aa.",
        ".a.k..aa.",
        ".a.kk.aa.",
        ".a.k.kaa.",
        ".a.kk.aa.",
        ".a....aa.",
        ".aaaaaaa.",
        ".........",
      ]}
    />
  );
}

export function PdfIcon({ className }: IconProps) {
  return (
    <PixelGrid
      className={className}
      size={12}
      pixels={[
        ".aaaaaa..",
        ".a....aa.",
        ".a.kk.aa.",
        ".a.k..aa.",
        ".a.kk.aa.",
        ".a.k.kaa.",
        ".a.k..aa.",
        ".a.kk.aa.",
        ".aaaaaaa.",
        ".........",
      ]}
    />
  );
}

export type DesktopIconName =
  | "computer"
  | "folder"
  | "file"
  | "game"
  | "bin"
  | "floppy"
  | "help"
  | "warning"
  | "key"
  | "folderLocked"
  | "image"
  | "html"
  | "pdf";

export const DESKTOP_ICONS: Record<DesktopIconName, (p: IconProps) => JSX.Element> = {
  computer: ComputerIcon,
  folder: FolderIcon,
  file: FileIcon,
  game: GameIcon,
  bin: BinIcon,
  floppy: FloppyIcon,
  help: HelpIcon,
  warning: WarningIcon,
  key: KeyIcon,
  folderLocked: FolderLockedIcon,
  image: ImageIcon,
  html: HtmlIcon,
  pdf: PdfIcon,
};
