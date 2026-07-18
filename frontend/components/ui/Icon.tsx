// components/ui/Icon.tsx
//
// Inline SVG icon set — no icon library, to protect the <150KB bundle budget
// (Technical Architecture §14). Stroke-based, inherits currentColor.
import type { ReactElement, SVGProps } from "react";

export type IconName =
  | "home"
  | "bible"
  | "library"
  | "prayer"
  | "share"
  | "speaker"
  | "thumb-up"
  | "thumb-down"
  | "lamp"
  | "chat"
  | "path"
  | "book"
  | "scroll"
  | "calendar"
  | "journal"
  | "heart"
  | "send"
  | "search"
  | "menu"
  | "close"
  | "chevron-left"
  | "chevron-right"
  | "play"
  | "download"
  | "info"
  | "more"
  | "signout"
  | "check"
  | "bell";

const PATHS: Record<IconName, ReactElement> = {
  home: (
    <>
      <path d="M4 11 12 4l8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  bible: (
    <>
      <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
      <path d="M11.5 8v5M9 10.5h5" />
    </>
  ),
  library: (
    <>
      <path d="M4 4.5h3.2V20H4zM9.4 4.5h3.2V20H9.4z" />
      <path d="m15 5.6 3.1-.9L21.5 19l-3.1.9Z" />
    </>
  ),
  prayer: (
    <>
      <path d="M12 3c1.6 2 2.8 3.6 2.8 5.3a2.8 2.8 0 1 1-5.6 0C9.2 6.6 10.4 5 12 3Z" />
      <path d="M8.5 13.5h7M10 13.5V20h4v-6.5" />
    </>
  ),
  share: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v6H5V7h6" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" />
    </>
  ),
  "thumb-up": (
    <>
      <path d="M7 11v9H4v-9h3Z" />
      <path d="M7 11.5 11 4c1.3 0 2.2 1 2.2 2.2 0 .5-.4 2-.9 3.3h5c1 0 1.8.9 1.6 1.9l-1.2 6.4c-.2 1-1 1.7-2 1.7H7" />
    </>
  ),
  "thumb-down": (
    <>
      <path d="M17 13V4h3v9h-3Z" />
      <path d="M17 12.5 13 20c-1.3 0-2.2-1-2.2-2.2 0-.5.4-2 .9-3.3h-5c-1 0-1.8-.9-1.6-1.9l1.2-6.4c.2-1 1-1.7 2-1.7H17" />
    </>
  ),
  lamp: (
    <>
      <path d="M12 3c-3 0-5 2.2-5 5 0 2.1 1.2 3.3 2 4.2.6.7.9 1.2.9 2.1h4.2c0-.9.3-1.4.9-2.1.8-.9 2-2.1 2-4.2 0-2.8-2-5-5-5Z" />
      <path d="M10 18.5h4M11 21h2" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5.5h16a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3.5V15.5H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z" />
    </>
  ),
  path: (
    <>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M8 6h6a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h6" />
    </>
  ),
  book: (
    <>
      <path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
      <path d="M17 7h2v13h-9" />
    </>
  ),
  scroll: (
    <>
      <path d="M7 4h10a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 9h16M8 3v4M16 3v4" />
    </>
  ),
  journal: (
    <>
      <path d="M6 3h12v18l-6-3-6 3V3Z" />
    </>
  ),
  heart: (
    <path d="M12 20s-7-4.3-9.2-8.3C1.3 8.9 2.7 5.5 6 5.5c2 0 3.2 1.4 4 2.5.8-1.1 2-2.5 4-2.5 3.3 0 4.7 3.4 3.2 6.2C19 15.7 12 20 12 20Z" />
  ),
  send: <path d="M4 12 20 4l-4 16-4-7-8-1Z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-3.2-3.2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  "chevron-left": <path d="m14 6-6 6 6 6" />,
  "chevron-right": <path d="m10 6 6 6-6 6" />,
  play: <path d="M8 5.5 18 12 8 18.5v-13Z" />,
  download: (
    <>
      <path d="M12 4v10m0 0 3.5-3.5M12 14l-3.5-3.5" />
      <path d="M5 18h14" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  more: (
    <>
      <circle cx="6" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="18" cy="12" r="1.4" />
    </>
  ),
  signout: (
    <>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 12H3m0 0 3-3m-3 3 3 3" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 22, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
