# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring managers for full-stack and frontend roles, mostly outside Korea (UAE, Europe, global remote). They open the site from the owner's LinkedIn profile or a job application and decide in one to two minutes whether to interview her. Tech leads reading a project's detail page are a secondary audience.

## Product Purpose

A personal portfolio for a full-stack engineer with a frontend background (eight years, Pangyo then Abu Dhabi). It shows her work project by project, each labelled with the company it was built at, so a recruiter can see what she built, where, when and with which skills. Success: the visitor reaches out or moves her to interview.

## Positioning

What the visitor should remember: craft and polish. The portfolio itself is the proof that she builds interfaces with care; the projects support that claim.

## Operating Context

- Visited on desktop from LinkedIn or an application link, sometimes on a phone.
- Content comes from two resume drafts (English resume artifact and a Korean career note).
- Companies, newest first: H LAB (Abu Dhabi, 2022–now), NEOPLY (Pangyo, 2021–2022; the team moved to Abu Dhabi as H LAB), Neowiz (Pangyo, 2018–2021).
- Education: Konkuk University, B.S. in Software, 2014–2019.

## Capabilities and Constraints

- Next.js 16 App Router, Tailwind 4, Motion (`motion/react`), deployed on Vercel.
- `/proto/*` routes are design prototypes the owner compares before choosing one: scroll, road, journey.
- Content lives in `src/content/profile.ts` and `src/content/projects.ts`; every prototype reads from there.
- Each project has a summary screen (intro, what she did, skills) and a detail page (`/projects/[slug]`: more detail, a hard problem solved, screens, her reflection).
- Unreleased product names must never appear: Gambit to Crown, MoltPlay, Keya. The Dubai real estate screenshot must stay cropped so its logo is hidden.
- No personal details beyond name, role, years of experience and LinkedIn.

## Brand Commitments

- Name, role, years of experience and LinkedIn on the first screen; education at the end.
- Copy in English.
- The owner is a woman with a chin-length bob; the pixel traveller on `/proto/journey` represents her and keeps one outfit colour across stages.
- Company logos supplied by the owner: `public/logos/` (H LAB, Neowiz, Konkuk seal). No NEOPLY logo yet.

## Evidence on Hand

- Real product screenshots in `public/projects/` (OTC, AI chess, MegaSender, Dubai real estate, Stablez, NEOPIN swap/staking/pool).
- Generated stand-in images for the two Neowiz projects (Pmang web services, blockchain casino); the owner has rejected several versions.
- No testimonials, metrics or press: do not invent any.

## Product Principles

1. A recruiter must find company, role, period and skills for any project within seconds.
2. The site's own craft is the argument: every detail finished, nothing templated.
3. The work leads; decoration never hides a screenshot or makes text harder to read.
4. Truthful content only: no invented numbers, quotes or claims.

## Accessibility & Inclusion

Readable body text (16px or more), keyboard navigation, reduced-motion support on every animated prototype.
