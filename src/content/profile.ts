export const profile = {
  name: "Soeun Jun",
  nameKo: "전소은",
  role: "Full-Stack Engineer",
  experience: "8+ years",
  careerStart: 2018,
  location: "Abu Dhabi, UAE",
  /** Lead line, from the full-stack CV summary (Dec 31, 2026) */
  summary: "Full-stack engineer with eight years of experience building web applications for financial services, real estate and gaming.",
  /** The rest of the CV summary, in first person */
  about: [
    "My background is in frontend development with TypeScript, React and Next.js. I now also build backend services with Node.js, NestJS and MongoDB.",
    "I've worked on products from design through deployment and ongoing support.",
    "I use AI tools for development, code reviews, testing and documentation.",
  ],
  linkedin: {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/soeun-jun-1a3804165",
  },
  education: {
    school: "Konkuk University",
    degree: "B.S. in Software",
    period: "2014 – 2019",
  },
} as const;
