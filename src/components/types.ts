export type EducationItem = {
  degree: string;
  school: string;
  period: string;
};

export type ExperienceItem = {
  role: string;
  org: string;
  period: string;
  description: string;
};

export type LeadershipItem = {
  role: string;
  org: string;
  period: string;
  description: string;
};

export type ContactLink = {
  type: "email" | "linkedin" | "github";
  href: string;
  label: string;
};

export type SiteConfig = {
  name: string;
  /** Chinese name; 光 in it is picked out on the page. */
  nameZh: string;
  about: {
    photoImageKey: string;
    education: EducationItem[];
  };
  experience: ExperienceItem[];
  leadership: LeadershipItem[];
  contact: { links: ContactLink[] };
  cv: { href: string; label: string };
  footer: { label: string };
};

export type ProjectDetailLink = {
  label: string;
  href: string;
  description: string;
};

export type Project = {
  title: string;
  org: string;
  description: string;
  link: string;
  metric: string;
  metricLabel: string;
  tags: string[];
  detailSummary?: string;
  detailBullets?: string[];
  detailLinks?: ProjectDetailLink[];
  citations?: string[];
};

export type Publication = {
  cv?: { order: number; category: "Papers" | "Under review" | "Talks"; date: string; venue: string };
  authors: string;
  year: string;
  kind?: "podium" | "poster" | "talk" | "panel";
  title: string;
  venue: string;
  href?: string;
  linkLabel?: string;
};

export type PublicationGroup = {
  group: string;
  items: Publication[];
};

export type Honour = {
  title: string;
  org: string;
  date: string;
};
