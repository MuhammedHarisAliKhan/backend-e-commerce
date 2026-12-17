import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  width: 20,
  height: 20,
  ...props,
});

/* ---------------- Marketplace identity icons ---------------- */

export const BagIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4.4 8.2h15.2l-1.1 11a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8l-1.1-11Z" />
    <path d="M8.6 8.2V6.4a3.4 3.4 0 0 1 6.8 0v1.8" />
    <path d="M9.4 12.2c.6 1.2 1.5 1.8 2.6 1.8s2-.6 2.6-1.8" />
  </svg>
);

export const UtensilsIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6.2 3v6.1a2.4 2.4 0 0 0 4.8 0V3" />
    <path d="M8.6 11.5V21" />
    <path d="M17.6 3c-1.6 1.1-2.4 2.9-2.4 5.3 0 1.7.7 2.8 2.1 3.2V21" />
  </svg>
);

export const BriefcaseIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="2.8" y="7.2" width="18.4" height="12.6" rx="2" />
    <path d="M8.6 7.2V5.6a2 2 0 0 1 2-2h2.8a2 2 0 0 1 2 2v1.6" />
    <path d="M2.8 12.4c2.9 1.2 5.9 1.8 9.2 1.8s6.3-.6 9.2-1.8" />
    <path d="M11 13.6h2" />
  </svg>
);

/* ---------------- UI icons ---------------- */

export const SearchIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="10.8" cy="10.8" r="6.4" />
    <path d="m15.6 15.6 4 4" />
  </svg>
);

export const ArrowRightIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 12h15.2" />
    <path d="m13.6 6.4 5.6 5.6-5.6 5.6" />
  </svg>
);

export const ArrowUpRightIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M7 17 17 7" />
    <path d="M8.4 7H17v8.6" />
  </svg>
);

export const PlusIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const StarIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8L12 4Z" />
  </svg>
);

export const PinIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 21s6.6-5.4 6.6-10.2A6.6 6.6 0 0 0 5.4 10.8C5.4 15.6 12 21 12 21Z" />
    <circle cx="12" cy="10.6" r="2.4" />
  </svg>
);

export const ClockIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M12 7.6V12l3 1.8" />
  </svg>
);

export const CheckIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="m5 12.6 4.4 4.4L19 7.4" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const TrashIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4.8 7.2h14.4" />
    <path d="M9.2 7.2V5.6a1.6 1.6 0 0 1 1.6-1.6h2.4a1.6 1.6 0 0 1 1.6 1.6v1.6" />
    <path d="M6.8 7.2 7.8 20a1.6 1.6 0 0 0 1.6 1.5h5.2a1.6 1.6 0 0 0 1.6-1.5l1-12.8" />
    <path d="M10.6 11v6M13.4 11v6" />
  </svg>
);

export const EditIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4.8 19.2h3.2L18 9.2a2.2 2.2 0 0 0-3.2-3.2L4.8 16v3.2Z" />
    <path d="m13.8 6.8 3.4 3.4" />
  </svg>
);

export const EyeIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M2.6 12S6 6.2 12 6.2 21.4 12 21.4 12 18 17.8 12 17.8 2.6 12 2.6 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

export const ShieldIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3.2 5 6v5.6c0 4.2 2.9 7.6 7 9.2 4.1-1.6 7-5 7-9.2V6l-7-2.8Z" />
    <path d="m9.2 12 2 2 3.6-3.8" />
  </svg>
);

export const ChartIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 20V4" />
    <path d="M4 20h16" />
    <path d="M8 20v-6M12.5 20V8.4M17 20v-9" />
  </svg>
);

export const UsersIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="9.4" cy="8.6" r="3.2" />
    <path d="M3.6 19.4c.6-3 2.9-4.6 5.8-4.6s5.2 1.6 5.8 4.6" />
    <path d="M16.2 6.2a3 3 0 0 1 0 5.8" />
    <path d="M17.6 14.9c2 .5 3.3 1.9 3.8 4" />
  </svg>
);

export const TagIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4.4 11.4V5.2a.8.8 0 0 1 .8-.8h6.2c.2 0 .4.1.6.2l7.4 7.4a.8.8 0 0 1 0 1.2l-6.2 6.2a.8.8 0 0 1-1.2 0L4.6 12a.8.8 0 0 1-.2-.6Z" />
    <circle cx="8.4" cy="8.4" r="1.3" />
  </svg>
);

export const LogoutIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M14.6 7.6V5.4a1.6 1.6 0 0 0-1.6-1.6H6.2a1.6 1.6 0 0 0-1.6 1.6v13.2a1.6 1.6 0 0 0 1.6 1.6H13a1.6 1.6 0 0 0 1.6-1.6v-2.2" />
    <path d="M9.6 12h10" />
    <path d="m16.8 8.8 3.2 3.2-3.2 3.2" />
  </svg>
);

export const MenuIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

export const PhoneIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6.4 4h3l1.4 3.6-2 1.4a10.6 10.6 0 0 0 5.2 5.2l1.4-2 3.6 1.4v3a1.6 1.6 0 0 1-1.8 1.6C11.4 17.6 6.4 12.6 4.8 5.8A1.6 1.6 0 0 1 6.4 4Z" />
  </svg>
);

export const MailIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="3.2" y="5.6" width="17.6" height="12.8" rx="2" />
    <path d="m4.4 7.2 7.6 5.4 7.6-5.4" />
  </svg>
);

export const HeartIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 19.6S4.4 15.2 4.4 9.9A3.9 3.9 0 0 1 12 8.2a3.9 3.9 0 0 1 7.6 1.7c0 5.3-7.6 9.7-7.6 9.7Z" />
  </svg>
);

export const SlidersIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 8h10M18 8h2M4 16h4M12 16h8" />
    <circle cx="16" cy="8" r="2" />
    <circle cx="10" cy="16" r="2" />
  </svg>
);

export const ChevronDownIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="m6 9.6 6 6 6-6" />
  </svg>
);

export const TruckIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M2.8 7.2h10.4v9.6H2.8z" />
    <path d="M13.2 10.4h3.6l3.4 3.2v3.2h-7z" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </svg>
);

export const LeafIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M5 19c-1.6-6 2-12 14-13.4C19.6 15 14 20.6 5 19Z" />
    <path d="M9.4 15.4c2-2.6 4.4-4.4 7.2-5.6" />
  </svg>
);

export const StoreIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 9.6V19a1.6 1.6 0 0 0 1.6 1.6h12.8A1.6 1.6 0 0 0 20 19V9.6" />
    <path d="M3.2 9.6 5.4 4h13.2l2.2 5.6a3 3 0 0 1-5.6 1.8 3 3 0 0 1-5.2 0 3 3 0 0 1-5.6-1.8Z" />
    <path d="M9.8 20.6v-5.4h4.4v5.4" />
  </svg>
);

export const GridIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="4" y="4" width="7" height="7" rx="1.4" />
    <rect x="13" y="4" width="7" height="7" rx="1.4" />
    <rect x="4" y="13" width="7" height="7" rx="1.4" />
    <rect x="13" y="13" width="7" height="7" rx="1.4" />
  </svg>
);

export const SparkIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3.6 13.7 9l5.4 1.7-5.4 1.7L12 17.8 10.3 12.4 4.9 10.7 10.3 9 12 3.6Z" />
    <path d="M18.6 16.6 19.4 19l2.4.8-2.4.8-.8 2.4" />
  </svg>
);

export const AlertIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 4.6 21 19.4H3L12 4.6Z" />
    <path d="M12 10v4M12 16.6v.4" />
  </svg>
);

export const MARKETPLACE_ICONS = {
  bag: BagIcon,
  utensils: UtensilsIcon,
  briefcase: BriefcaseIcon,
} as const;
