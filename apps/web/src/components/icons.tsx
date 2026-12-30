import type { SVGProps } from "react";

function Outline({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      {children}
    </svg>
  );
}

export const PlusIcon = (props: SVGProps<SVGSVGElement>) => (
  <Outline {...props}>
    <path d="M12 5v14M5 12h14" />
  </Outline>
);

export const FolderIcon = (props: SVGProps<SVGSVGElement>) => (
  <Outline {...props}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </Outline>
);

export const SettingsIcon = (props: SVGProps<SVGSVGElement>) => (
  <Outline {...props}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Outline>
);

export const TrashIcon = (props: SVGProps<SVGSVGElement>) => (
  <Outline {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </Outline>
);
