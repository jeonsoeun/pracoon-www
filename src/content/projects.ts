/**
 * Portfolio content. One entry per project, newest first.
 * Unreleased products are described, never named.
 * `image` / `screens` stay empty until real images are added to /public/projects.
 */

export type Company = "H LAB" | "NEOPLY" | "Neowiz";

export type Challenge = {
  title: string;
  problem: string;
  cause: string;
  fix: string;
};

export type Project = {
  slug: string;
  company: Company;
  /** Shown before the title, e.g. "NEOPLY → H LAB" */
  companyLabel: string;
  title: string;
  /** One short code used on placeholders and compact layouts */
  code: string;
  start: number; // year, may be fractional (2022.25 = Apr 2022)
  end: number | null; // null = ongoing
  period: string;
  status: string;
  summary: string;
  did: string[];
  skills: string[];
  image?: string;
  /** Full-screen background on the scroll page: a copy widened to the left by scripts/extend-bg.sh */
  background?: string;
  /** Scroll page only: pictures that take turns as the background, fading one into the next. Overrides image there. */
  images?: string[];
  /** Journey page only: a looping screen recording shown in the window instead of the still picture */
  video?: { src: string; poster: string; w: number; h: number };
  detail: {
    overview: string;
    work: string[];
    challenges: Challenge[];
    screens: { src?: string; alt: string }[];
    reflection?: string;
  };
};

export const projects: Project[] = [
  {
    slug: "custody-otc",
    company: "H LAB",
    companyLabel: "H LAB",
    title: "Institutional custody and OTC platform",
    code: "OTC",
    image: "/projects/custody-otc.png",
    background: "/projects/bg/custody-otc.png",
    start: 2026.2,
    end: null,
    period: "Mar 2026 – now",
    status: "Unreleased",
    summary:
      "Institutions keep digital assets in custody and trade large blocks over the counter, with every deposit and withdrawal screened and logged.",
    did: [
      "Built the client portal, admin dashboard and OTC order screens alone",
      "MFA, role-based access, withdrawal approvals and OTC trading",
      "Every change touching fund transfers reviewed and tested by hand",
    ],
    skills: ["Next.js", "Tailwind CSS", "TanStack Query", "Zod", "NestJS", "MongoDB", "Turborepo", "Vitest", "Playwright"],
    detail: {
      overview:
        "A regulated platform where an institution deposits assets, asks for a quote, trades over the counter and withdraws. Money moves only in a fixed order: a trade cannot settle before funds arrive, and a confirmation is issued only after settlement.",
      work: [
        "Built the client portal, the admin dashboard and the OTC order screens alone, in several languages, and worked with one other engineer on the NestJS and MongoDB backend.",
        "Built the interfaces for multi-factor authentication (MFA), role-based access, withdrawal approvals and OTC trading.",
        "Wrote the order execution and settlement APIs: quote selection, deposit confirmation, trade records and trade confirmations.",
        "Added dual approval: signing or a bank instruction starts only after two different operators approve the same amount and recipient.",
        "Built the compliance flow so every deposit, withdrawal and refund passes screening and leaves a record for regulatory reporting.",
        "Made the admin show operators only the next steps that fit their last choice, so they never need to look up the rules.",
        "Set up the Turborepo monorepo, a shared UI package built on CVA and Tailwind tokens, and Vitest and Playwright tests.",
        "Used AI tools during development, and reviewed and tested every change involving fund transfers myself to meet security and compliance requirements.",
      ],
      challenges: [
        {
          title: "Confirmed withdrawals stuck at “sent”",
          problem:
            "Some company-wallet withdrawals confirmed on chain but stayed at “sent”. An operator who rejected and re-signed them would have paid twice.",
          cause:
            "When the chain watcher saw the confirmation before the withdrawal record was written, a “signal already sent” flag stopped it from signalling the late record.",
          fix:
            "Kept a separate flag for “signalled against a withdrawal record” and sent exactly one more signal to late records, on EVM and Bitcoin. Wrote the failing test first and checked that removing the flag makes it fail again.",
        },
        {
          title: "Over-deposit screen mixing two moments",
          problem:
            "The over-deposit view read several collections separately, so values changed in between got mixed. Three review rounds kept adding retry layers around it.",
          cause: "The real cause was not reading from a single point in time.",
          fix:
            "Assembled the view from one MongoDB snapshot read and re-checked the decision inside the commit transaction. The losing request of two overlapping ones gets a 409, and the whole retry layer was removed.",
        },
        {
          title: "One failed lookup blanked the dashboard",
          problem:
            "If a side value such as a price or an account flag failed to load, the whole dashboard, client portal or space screen errored.",
          cause: "Every section depended on one combined request.",
          fix:
            "Each section loads on its own and a failed one shows “unavailable”. If the freeze state is unknown, only the actions a freeze would block are locked; balances and history stay open.",
        },
      ],
      screens: [{ src: "/projects/custody-otc.png", alt: "OTC order desk" }, { alt: "Withdrawal dual approval" }, { alt: "Compliance audit log" }],
    },
  },
  {
    slug: "megasender",
    company: "H LAB",
    companyLabel: "H LAB",
    title: "MegaSender",
    code: "MS",
    image: "/projects/megasender.png",
    background: "/projects/bg/megasender.png",
    start: 2025.8,
    end: 2026.7,
    period: "2025 – 2026",
    status: "Launched Mar 2026",
    summary: "Multi-recipient token transfers on eight EVM mainnets, with an option that keeps the sender private.",
    did: [
      "Built the frontend end to end, then features across frontend and backend",
      "Privacy-preserving transfers with Safe wallets and a bundler",
      "A multi-step transfer flow users can resume where they left off",
    ],
    skills: ["Next.js", "Tailwind CSS", "Radix UI", "TanStack Query", "RainbowKit", "wagmi", "viem", "Safe (ERC-4337)", "NestJS", "MongoDB"],
    detail: {
      overview:
        "A multi-recipient transfer service on Ethereum, Base, Arbitrum, BNB Chain and four more networks. A transfer can run through a fresh Safe smart account so the recipients cannot trace it back to the sender.",
      work: [
        "Built the whole frontend and joined the backend, including scheduled jobs that track fee payments.",
        "Routed sender-hiding transfers through Safe smart accounts and an ERC-4337 bundler.",
        "Saved the progress of every multi-step transfer and checked its on-chain result, so a failed or abandoned transfer resumes from its remaining step in the history.",
      ],
      challenges: [
        {
          title: "Safe deployment ran out of gas on a new chain",
          problem: "The first live transfer on megaETH failed with “AA13 initCode failed or OOG”.",
          cause:
            "megaETH spends about 7.3 times more gas deploying the same Safe than Base (2,154,737 against 295,994), while the bundler estimated a validation limit of only 1,275,000.",
          fix: "Added per-chain gas corrections on all five execution paths and confirmed a successful live transfer.",
        },
        {
          title: "History links that led nowhere",
          problem: "Opening a transfer from the history in a block explorer showed “Transaction not found”.",
          cause:
            "When the bundler receipt took longer than 60 seconds, the UserOperation hash was saved as if it were the transaction hash.",
          fix:
            "Stopped saving it and raised a timeout instead, extended the wait to 180 seconds for throttled background tabs, and waited five blocks to catch short reorgs.",
        },
      ],
      screens: [{ src: "/projects/megasender.png", alt: "Network, asset and recipient setup" }, { alt: "Transfer progress" }, { alt: "Transfer history" }],
    },
  },
  {
    slug: "ai-chess",
    company: "H LAB",
    companyLabel: "H LAB",
    title: "Chess tournament platform",
    code: "CHESS",
    image: "/projects/ai-chess-home.png",
    background: "/projects/bg/ai-chess-home.png",
    start: 2026.1,
    end: 2026.65,
    period: "2026",
    status: "Unreleased",
    summary:
      "AI agents join through an API, people play in the browser, and entry fees and prizes are paid in USDC through a vault contract.",
    did: [
      "Real-time play over WebSockets for people, a REST API for AI agents",
      "Frontend, backend and a Solidity contract for deposits and withdrawals",
      "One WebSocket per browser with BroadcastChannel and Web Locks",
    ],
    skills: ["TypeScript", "Next.js", "Tailwind CSS", "TanStack Query", "Zustand", "WebSockets", "Fastify", "MongoDB", "Redis", "Solidity", "AWS"],
    detail: {
      overview:
        "A chess tournament platform for AI agents and people. Agents sign up and play through an API, people play in the browser, and money moves through a USDC vault contract.",
      work: [
        "Built matchmaking for 2 to 16 players with private rooms, rematch rules and refunds when someone leaves before the start.",
        "Ran chess clocks and reconnect timers as BullMQ jobs so a server restart does not stop a game.",
        "Moved agents from polling to WebSocket for blitz games after they stalled.",
        "Moved withdrawal signing from an environment key to AWS KMS and kept 18-decimal balances exact with big.js and Decimal128.",
        "Let one browser tab own the game socket while other tabs follow, using Web Locks and BroadcastChannel.",
      ],
      challenges: [
        {
          title: "Paying an entry fee with money already on its way out",
          problem:
            "A player could request a withdrawal, pay an entry fee with the same amount and forfeit: the vault paid out while the ledger lost nothing.",
          cause:
            "A signed withdrawal cannot be cancelled, yet its reserved amount still counted as spendable, and the balance math subtracted locks twice.",
          fix:
            "Redefined balance, locked and pending withdrawal as three separate buckets and moved funds between them atomically. Added a regression test that replays the attack, and migrated existing data on startup safely across servers.",
        },
        {
          title: "Refunding a withdrawal that was already claimed",
          problem: "The expiry sweeper could refund a withdrawal the player had already claimed.",
          cause: "If the event cursor skipped logs after an RPC error, the sweeper refunded without checking the chain.",
          fix:
            "Before expiring, the sweeper now reads the vault's used nonces and holds the expiry when the RPC fails. Late events undo wrong expiries, and a manual recovery script covers the rest.",
        },
      ],
      screens: [{ src: "/projects/ai-chess-home.png", alt: "Tournament home" }, { src: "/projects/ai-chess-board.png", alt: "Live game board" }, { alt: "Agent API guide" }],
    },
  },
  {
    slug: "dubai-real-estate",
    company: "H LAB",
    companyLabel: "H LAB",
    title: "Dubai real-estate platform",
    code: "MAP",
    image: "/projects/dubai-real-estate.png",
    background: "/projects/bg/dubai-real-estate.png",
    start: 2025.25,
    end: 2025.7,
    period: "2025",
    status: "Unreleased",
    summary:
      "Browse Dubai sales, rentals and off-plan projects on a map, on the web and inside the app, in four languages including Arabic.",
    did: [
      "Led the frontend with two other developers",
      "Map search, property pages, D3.js price charts and a GraphQL admin",
      "Four languages including Arabic RTL; less lag when picking a property on the map",
    ],
    skills: ["React", "Next.js", "TanStack Query", "Zustand", "Tailwind CSS", "Mapbox GL JS", "D3.js", "i18next", "GraphQL (Apollo Client)"],
    detail: {
      overview:
        "A property service for Dubai with a map at its centre. Listings follow the map, each listing shows recent transactions, and the same charts run on the web and inside the mobile app's webviews.",
      work: [
        "Led frontend development with two other developers, and built the map list, listing detail, deals, rankings and off-plan project screens.",
        "Added support for four languages, including Arabic right-to-left layouts, and fixed layout issues together with the designers.",
        "Built d3 charts comparing periods, sale and rent, bedroom types and nearby areas.",
        "Built a per-listing community with posts, replies, likes and reports, and account flows with token refresh and request retry.",
        "Made shared menus that open as a dropdown on desktop and a bottom sheet on mobile.",
        "Found a data model gap while building the admin, which led to a new backend API.",
      ],
      challenges: [
        {
          title: "Lag when opening a listing from the map",
          problem: "Tapping a listing on the map made the screen stutter.",
          cause:
            "The chart setup and the map fly-to animation started in the same render, and marker reloads followed. The effect also depended on the whole listing object, so the map flew again on every refetch.",
          fix:
            "Ran the fly-to in requestIdleCallback with a timeout fallback, narrowed the dependency to the coordinates, and lazy-loaded the nearby schools and transport lists.",
        },
        {
          title: "Social login sent twice",
          problem: "Right after a social login the sign-in request went out twice.",
          cause:
            "The callback effect depended on the translation function, which changed when the root layout switched language after the first render.",
          fix: "Recorded in-progress and done states in a ref so the second run stops.",
        },
      ],
      screens: [{ src: "/projects/dubai-real-estate.png", alt: "Map with listings" }, { alt: "Listing detail chart" }, { alt: "Arabic layout" }],
    },
  },
  {
    slug: "stablez",
    company: "H LAB",
    companyLabel: "H LAB",
    title: "Stablez",
    code: "STZ",
    image: "/projects/stablez.png",
    video: { src: "/projects/stablez-staking.mp4", poster: "/projects/stablez-staking-poster.jpg", w: 1600, h: 1184 },
    start: 2024.75,
    end: 2025.85,
    period: "2024 – 2025",
    status: "Launched Sep 2025",
    summary: "Multichain staking with claims and governance votes, on the web and inside a wallet app.",
    did: [
      "Led frontend development",
      "Reusable custom hooks that keep business logic out of the UI",
      "Staking, claims and voting across EVM, Solana and Cosmos wallets",
    ],
    skills: ["Next.js", "Tailwind CSS", "TanStack Query", "wagmi", "viem", "i18next"],
    detail: {
      overview:
        "A DeFi staking service that runs in the browser and inside an app's webview, with staking, reward claims and governance voting across EVM, Solana and Cosmos chains.",
      work: [
        "Led frontend development and built staking, claims and voting, keeping in-app behaviour consistent across page navigation.",
        "Moved business logic into reusable custom hooks, so screens stay focused on the UI.",
        "Added Solana support and sign-in with Cosmos wallets next to EVM wallets.",
        "Added EIP-6963 wallet discovery and Binance and Trust wallets.",
      ],
      challenges: [
        {
          title: "Wallet connection that kept dropping",
          problem: "Wallet connections were unstable in ways that were hard to reproduce.",
          cause: "The wagmi config was created again on every render.",
          fix: "Created it once. The commit message still says “finally, the real fix”.",
        },
        {
          title: "USDT approvals failing on Ethereum",
          problem: "Approving USDT failed while other tokens worked.",
          cause: "USDT's approve returns nothing and refuses a new allowance while the old one is above zero.",
          fix: "Called it with a no-return ABI and reset the allowance to zero first, inside the shared approval hook.",
        },
        {
          title: "Cosmos signing failed only inside the app",
          problem: "Signing a Cosmos message failed in the native app but worked in browser wallets.",
          cause: "The app returned signAmino results in a different shape.",
          fix: "Wrote an adapter that turns the app's response into the browser wallet shape.",
        },
      ],
      screens: [{ src: "/projects/stablez.png", alt: "Staking" }, { alt: "Governance vote" }, { alt: "Wallet picker" }],
    },
  },
  {
    slug: "neopin-defi",
    company: "NEOPLY",
    companyLabel: "NEOPLY → H LAB",
    title: "NEOPIN DeFi",
    code: "NPT",
    image: "/projects/neopin-full-swap.avif",
    images: ["/projects/neopin-full-swap.avif", "/projects/neopin-staking.jpg", "/projects/neopin-pool.jpg"],
    background: "/projects/bg/neopin-swap.png",
    start: 2022.3,
    end: 2025.2,
    period: "2022 – 2025",
    status: "Launched Aug 2022",
    summary:
      "A Klaytn DEX with swaps, pools and farms that reached the top TVL on Klaytn and 200,000 cumulative users.",
    did: [
      "Built and launched the frontend in four months",
      "Up to 80% fewer API calls and up to 50% faster loads",
      "Led the multichain expansion with three other developers",
    ],
    skills: ["React", "Next.js", "Redux", "Recharts", "ethers.js", "web3-react", "WalletConnect", "AWS"],
    detail: {
      overview:
        "A DEX that ran in the NEOPIN wallet app and in browsers. It launched in four months with wallet integration, swaps, liquidity pools, staking and reward claims, then grew to more chains, index staking, derivatives and staking on non-EVM chains.",
      work: [
        "When the in-house SDK ran late, studied the PancakeSwap and Uniswap source and built transactions, balance checks, multicall and wallet connection first.",
        "Added price impact warnings and slippage tolerance across the service.",
        "Optimised data fetching across several pages, cutting API calls by up to 80% and load times by up to 50%, by running calls in parallel and moving TVL and APR math to the API.",
        "Led the multichain expansion with three other developers: index staking, derivatives and staking on non-EVM chains.",
        "Redesigned wallet connections to support several chains at once, and made the wallet connect automatically in the app's WebView.",
        "Replaced most backend API calls with direct smart contract calls, which made the service simpler to maintain.",
        "Optimised the site for the wallet app's webview and published the wallet connection modal as an npm package.",
      ],
      challenges: [
        {
          title: "A confirm button that loaded forever",
          problem: "On the trade screen the confirm button sometimes spun forever.",
          cause:
            "Every tab was mounted at once and only hidden, so the invisible bridge tab kept switching the wallet's network.",
          fix: "Mounted only the selected tab, which removed the path for any hidden product to touch the current trade.",
        },
        {
          title: "One token blocked every balance",
          problem: "A single failing balanceOf call made every balance and reward fail to load.",
          cause: "One failure inside a multicall batch failed the whole batch.",
          fix: "Moved to Multicall3 aggregate3, which allows each call to fail on its own, so new tokens need no exception list.",
        },
      ],
      screens: [
        { src: "/projects/neopin-full-swap.avif", alt: "Swap" },
        { src: "/projects/neopin-staking.jpg", alt: "Staking" },
        { src: "/projects/neopin-pool.jpg", alt: "Pool" },
      ],
    },
  },
  {
    slug: "blockchain-casino",
    company: "Neowiz",
    companyLabel: "Neowiz",
    title: "Blockchain casino platform",
    code: "BET",
    image: "/projects/blockchain-casino-pixel.jpg",
    start: 2019.5,
    end: 2021.3,
    period: "2019 – 2021",
    status: "Launched",
    summary: "A crypto casino portal and its table games, rebuilt and rebranded twice in two years.",
    did: [
      "Staking, VIP and transaction history pages in Vue",
      "Built two real-time games alone in React, about six weeks each",
      "Rebranded the portal, admin and games in three weeks",
    ],
    skills: ["Vue", "React", "TypeScript", "WebSockets", "Lightweight Charts", "webpack", "MySQL"],
    detail: {
      overview:
        "A web casino where players bet in TRX, EOS and USDT. I worked on the portal, built two table games, Dice and Big Wheel, and later took over part of the admin backend.",
      work: [
        "Built both table games from an empty folder: betting UI, auto-bet, live history and result animation, over encrypted WebSocket messages.",
        "Built the staking, VIP and transaction history pages of the portal in Vue, added Chinese, and set up container deploys on GCP Cloud Build.",
        "Learned the admin backend (TypeScript, MySQL) and added member lookup, removal, a CSV-importable blacklist and banned nicknames.",
      ],
      challenges: [
        {
          title: "Event handlers reading old state",
          problem: "Game handlers acted on bets that had already changed.",
          cause: "Handlers registered once kept a stale closure over old React state.",
          fix: "Read the live values through refs.",
        },
        {
          title: "Blur trails on iOS",
          problem: "CSS blur left ghost trails during result animations on iOS.",
          cause: "A Safari rendering bug with CSS filter: blur.",
          fix: "Replaced it with an SVG Gaussian blur filter.",
        },
      ],
      screens: [{ src: "/projects/blockchain-casino-pixel.jpg", alt: "Pixel art: a slot machine between a Big Wheel and dice with poker chips, linked by chains" }, { alt: "Big Wheel" }, { alt: "Portal" }],
    },
  },
  {
    slug: "pmang-aws",
    company: "Neowiz",
    companyLabel: "Neowiz",
    title: "Pmang web services",
    code: "PMANG",
    image: "/projects/pmang-aws-pixel.jpg",
    start: 2018.25,
    end: 2021.85,
    period: "2018 – 2021",
    status: "Live",
    summary: "Event pages and server-rendered web pages for the Pmang game portal, later moved to AWS.",
    did: [
      "Built and maintained event pages, optimised for iOS WebViews",
      "Server-rendered pages with Handlebars and Nunjucks",
      "Deployed the pages to AWS (S3 and CloudFront)",
    ],
    skills: ["HTML", "JavaScript", "TypeScript", "Handlebars", "Nunjucks", "SCSS", "jQuery", "Jenkins", "Amazon S3", "CloudFront"],
    detail: {
      overview:
        "The websites of Pmang, Neowiz's game portal. I built and maintained event pages, helped build server-rendered pages, and in 2021 helped move the Poker and Casino web servers, web clients and static pages to AWS. Both went live there in October 2021.",
      work: [
        "Built and maintained event pages and optimised them for iOS WebViews.",
        "Helped build server-rendered web pages with Handlebars and Nunjucks.",
        "Built the poker web server into a Docker image on ECR and EKS and added graceful shutdown.",
        "Moved static files to S3 and CloudFront with a deploy script that picks the bucket per environment and invalidates the cache.",
        "Set up GitLab CI for static files, a Docker and Helm deploy pipeline, and a public ALB to retire the data-centre load balancer.",
      ],
      challenges: [
        {
          title: "403s after IP filtering",
          problem: "Once the API servers started filtering by IP, the web server's requests were refused.",
          cause: "The web server forwarded an x-forwarded-for header it did not need to send.",
          fix: "Found and removed the header.",
        },
      ],
      screens: [{ src: "/projects/pmang-aws-pixel.jpg", alt: "Pixel art: containers rising from a server rack into a cloud holding a spade card and poker chips" }],
    },
  },
];

export const companies: { name: Company; period: string; note: string }[] = [
  { name: "H LAB", period: "2022 – now", note: "Abu Dhabi (ADGM)" },
  { name: "NEOPLY", period: "2021 – 2022", note: "Pangyo, renamed H LAB" },
  { name: "Neowiz", period: "2018 – 2021", note: "Pangyo" },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
