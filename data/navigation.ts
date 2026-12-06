export type NavIconName =
  | "Shield"
  | "UserCheck"
  | "Users"
  | "Lock"
  | "HardHat"
  | "FileText"
  | "PersonStanding"
  | "HeartPulse"
  | "FileCheck"
  | "PiggyBank"
  | "Briefcase"
  | "Plane"
  | "GraduationCap"
  | "Award"
  | "Presentation"
  | "Images"
  | "HeartHandshake";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconName;
}

export interface NavGroup {
  label: string;
  seeAllHref: string;
  /** Text of the last link in the dropdown; defaults to "See all". */
  seeAllLabel?: string;
  items: NavItem[];
}

export const corporateNav: NavGroup = {
  label: "Corporate",
  seeAllHref: "/corporate",
  items: [
    { label: "Keyman Insurance", href: "/corporate/keyman-insurance", icon: "Shield" },
    {
      label: "Director's Liability Insurance",
      href: "/corporate/directors-liability-insurance",
      icon: "UserCheck",
    },
    {
      label: "Employer Employee Insurance",
      href: "/corporate/employer-employee-insurance",
      icon: "Users",
    },
    {
      label: "Cybersecurity Insurance",
      href: "/corporate/cybersecurity-insurance",
      icon: "Lock",
    },
    { label: "Project Insurance", href: "/corporate/project-insurance", icon: "HardHat" },
    {
      label: "Professional Indemnity Insurance",
      href: "/corporate/professional-indemnity-insurance",
      icon: "Briefcase",
    },
    { label: "Surety Bonds", href: "/corporate/surety-bonds", icon: "FileCheck" },
    { label: "Gratuity Investments", href: "/corporate/gratuity-investments", icon: "PiggyBank" },
    { label: "Employee Benefits", href: "/corporate/employee-benefits", icon: "HeartHandshake" },
  ],
};

export const individualNav: NavGroup = {
  label: "Individuals",
  seeAllHref: "/individual",
  items: [
    { label: "Term Plans", href: "/individual/term-plans", icon: "FileText" },
    {
      label: "Retirement Plans",
      href: "/individual/retirement-plans",
      icon: "PersonStanding",
    },
    { label: "Health Insurance", href: "/individual/health-insurance", icon: "HeartPulse" },
    { label: "Travel Insurance", href: "/individual/travel-insurance", icon: "Plane" },
    {
      label: "Children Education Plans",
      href: "/individual/children-education-plans",
      icon: "GraduationCap",
    },
  ],
};

export const galleryNav: NavGroup = {
  label: "Gallery",
  seeAllHref: "/gallery",
  seeAllLabel: "All photos",
  items: [
    { label: "Recognition", href: "/gallery/recognition", icon: "Award" },
    { label: "Training", href: "/gallery/training", icon: "Presentation" },
  ],
};

export const primaryNavLinks = [
  { label: "About us", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact us", href: "/contact" },
];

export const secondaryNavLinks = [
  { label: "Our partners", href: "/partners" },
  { label: "Client reviews", href: "/#reviews" },
];

// Insurance category -> product dependent-dropdown mapping used by the callback form.
export const insuranceCategoryOptions = [
  { value: "corporate", label: "Corporate" },
  { value: "individual", label: "Individual" },
  { value: "employee-benefits", label: "Employee Benefits" },
] as const;

export const insuranceProductOptions: Record<string, { value: string; label: string }[]> = {
  corporate: [
    { value: "keyman-insurance", label: "Keyman Insurance" },
    { value: "directors-liability-insurance", label: "Director's Liability Insurance" },
    { value: "employer-employee-insurance", label: "Employer Employee Insurance" },
    { value: "cybersecurity-insurance", label: "Cybersecurity Insurance" },
    { value: "project-insurance", label: "Project Insurance" },
    { value: "professional-indemnity-insurance", label: "Professional Indemnity Insurance" },
    { value: "surety-bonds", label: "Surety Bonds" },
    { value: "gratuity-investments", label: "Gratuity Investments" },
  ],
  individual: [
    { value: "term-plans", label: "Term Plans" },
    { value: "retirement-plans", label: "Retirement Plans" },
    { value: "health-insurance", label: "Health Insurance" },
    { value: "travel-insurance", label: "Travel Insurance" },
    { value: "children-education-plans", label: "Children Education Plans" },
  ],
  "employee-benefits": [
    { value: "group-health", label: "Group Health Cover" },
    { value: "workmen-compensation", label: "Workmen Compensation" },
    { value: "group-personal-accident", label: "Group Personal Accident" },
    { value: "corporate-national-pension-scheme", label: "Corporate National Pension Scheme" },
  ],
};

export const callbackTimeOptions = [
  { value: "morning", label: "Morning (9 AM – 12 PM)" },
  { value: "afternoon", label: "Afternoon (12 PM – 4 PM)" },
  { value: "evening", label: "Evening (4 PM – 7 PM)" },
] as const;
