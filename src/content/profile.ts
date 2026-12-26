export const profile = {
  name: "Soeun Jun",
  nameKo: "전소은",
  role: "Full-Stack Engineer",
  experience: "8+ years",
  careerStart: 2018,
  location: "Abu Dhabi, UAE",
  /** Lead line, from the resume summary (Dec 2026) */
  summary:
    "Full-stack engineer with 8 years of experience, mainly in frontend with TypeScript, React and Next.js, and backend work in NestJS and MongoDB.",
  /** The rest of the resume summary, in first person */
  about: [
    "I'm often the sole web developer on a product, and I've led the frontend in teams of three.",
    "I have deep experience in Web3 across many EVM chains. Beyond Web3, I've built real estate platforms, games and AI chat services, and shipped multilingual products including Arabic (RTL).",
    "Right now I'm building a custody and OTC platform. I use AI coding assistants with review: they document and diagram each change, and I check it before moving on.",
  ],
  linkedin: {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/soeun-jun-1a3804165",
  },
  education: {
    school: "Konkuk University",
    degree: "B.S. in Software, College of Engineering",
    period: "2014 – 2019",
  },
} as const;
