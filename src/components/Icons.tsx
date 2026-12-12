import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function KeyframeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10 2.2L17.8 10L10 17.8L2.2 10L10 2.2Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <rect x="8.2" y="8.2" width="3.6" height="3.6" fill="currentColor" />
    </svg>
  );
}

export function CursorSelectIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.5 3.2L15.6 10.4L10.3 11.4L7.7 16.5L4.5 3.2Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GridGuideIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M7 2.5V17.5M13 2.5V17.5M2.5 7H17.5M2.5 13H17.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function MaskFrameIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="14" height="14" stroke="currentColor" strokeWidth="1.9" strokeDasharray="3 2" />
      <rect x="1.8" y="1.8" width="3" height="3" fill="currentColor" />
      <rect x="15.2" y="1.8" width="3" height="3" fill="currentColor" />
      <rect x="1.8" y="15.2" width="3" height="3" fill="currentColor" />
      <rect x="15.2" y="15.2" width="3" height="3" fill="currentColor" />
    </svg>
  );
}

export function TimelinePlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M5 4L16 10L5 16V4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M3 18H17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
    </svg>
  );
}

export function ChipIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="9.5" y="9.5" width="5" height="5" fill="currentColor" />
      <path
        d="M9 2.5V6M15 2.5V6M9 18V21.5M15 18V21.5M2.5 9H6M2.5 15H6M18 9H21.5M18 15H21.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function FilmReelIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M7 5V19M17 5V19M3 9.5H7M3 14.5H7M17 9.5H21M17 14.5H21" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10.5 9.5L14.5 12L10.5 14.5V9.5Z" fill="currentColor" />
    </svg>
  );
}

export function GitHubMarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.4 9.51 19.55C6.73 20.17 6.14 18.18 6.14 18.18C5.68 17 5.03 16.69 5.03 16.69C4.12 16.06 5.1 16.07 5.1 16.07C6.1 16.14 6.63 17.13 6.63 17.13C7.52 18.69 8.97 18.24 9.54 17.98C9.63 17.32 9.89 16.87 10.18 16.61C7.96 16.35 5.62 15.48 5.62 11.57C5.62 10.46 6.01 9.55 6.65 8.84C6.55 8.58 6.2 7.53 6.75 6.11C6.75 6.11 7.59 5.83 9.5 7.15C10.3 6.92 11.15 6.81 12 6.81C12.85 6.81 13.7 6.92 14.5 7.15C16.41 5.83 17.25 6.11 17.25 6.11C17.8 7.53 17.45 8.58 17.35 8.84C17.99 9.55 18.38 10.46 18.38 11.57C18.38 15.49 16.04 16.35 13.81 16.6C14.17 16.92 14.49 17.54 14.49 18.49C14.49 19.86 14.48 21.08 14.48 21.44C14.48 21.71 14.66 22.03 15.17 21.93C19.14 20.58 22 16.75 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

export function LinkedInMarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M5.2 3.5C4.1 3.5 3.3 4.3 3.3 5.4C3.3 6.5 4.1 7.3 5.2 7.3C6.3 7.3 7.1 6.5 7.1 5.4C7.1 4.3 6.3 3.5 5.2 3.5ZM3.5 9H6.9V20.5H3.5V9ZM9.3 9H12.5V10.6H12.6C13.1 9.7 14.2 8.7 16 8.7C19.5 8.7 20.2 11 20.2 14V20.5H16.8V14.8C16.8 13.4 16.8 11.7 14.9 11.7C13 11.7 12.7 13.2 12.7 14.7V20.5H9.3V9Z" />
    </svg>
  );
}

export function MailMarkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M4 7L12 13L20 7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11 3.5H16.5V9M16.5 3.5L9.5 10.5M14.5 11.5V15.5C14.5 16.05 14.05 16.5 13.5 16.5H4.5C3.95 16.5 3.5 16.05 3.5 15.5V6.5C3.5 5.95 3.95 5.5 4.5 5.5H8.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <rect x="7" y="7" width="9.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M13 7V4.5C13 3.95 12.55 3.5 12 3.5H4.5C3.95 3.5 3.5 3.95 3.5 4.5V12C3.5 12.55 3.95 13 4.5 13H7" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path d="M4.5 10.5L8.2 14.2L15.5 6.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  );
}
