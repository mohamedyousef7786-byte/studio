import type { SVGProps } from 'react';

export function PlasticIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m8 6 4-4 4 4" />
      <path d="M12 2v10" />
      <path d="M10 14H5.1c-.2 0-.5.1-.7.3-.2.2-.3.5-.3.7v4.4c0 .3.1.5.3.7.2.2.4.3.7.3H10" />
      <path d="M14 14h4.9c.3 0 .5.1.7.3.2.2.3.4.3.7v4.4c0 .3-.1.5-.3.7-.2.2-.4.3-.7.3H14" />
      <path d="M10 18h4" />
    </svg>
  );
}
