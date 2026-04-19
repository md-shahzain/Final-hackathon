/** Consistent preview feed when cloud backend is not connected (same shape as Firestore). */
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d
}

export const SEED_REQUESTS = [
  {
    id: 'preview-1',
    title: 'Need help making my portfolio responsive before demo day',
    description: 'My landing page breaks on tablet and mobile. I need help fixing spacing, hero alignment, and cards before our final showcase.',
    category: 'Web Development',
    urgency: 'High',
    authorId: 'p2',
    authorName: 'Sara Noor',
    tags: ['Responsive', 'Portfolio', 'CSS'],
    replyCount: 2,
    solved: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'preview-2',
    title: 'Poster design feedback — CTA feels weak',
    description: 'I created an event poster but the call to action is not strong enough. Need visual hierarchy and color advice.',
    category: 'Design',
    urgency: 'Medium',
    authorId: 'p3',
    authorName: 'Omar Farooq',
    tags: ['Poster', 'Branding', 'CTA'],
    replyCount: 1,
    solved: false,
    createdAt: daysAgo(5),
  },
  {
    id: 'preview-3',
    title: 'Resume review for frontend internship',
    description: 'Looking for feedback on my CV before applying to internship roles. Want advice on wording, projects, and layout.',
    category: 'Career',
    urgency: 'Low',
    authorId: 'p4',
    authorName: 'Hassan Ali',
    tags: ['Resume', 'Career', 'Internship'],
    replyCount: 1,
    solved: false,
    createdAt: daysAgo(12),
  },
  {
    id: 'preview-4',
    title: 'Production build failing — auth rules need a fix ASAP',
    description: 'The deployment fails because auth and route protection are mismatched. Need someone to inspect the flow and suggest the fix.',
    category: 'Web Development',
    urgency: 'High',
    authorId: 'p1',
    authorName: 'Ayesha Khan',
    tags: ['Build', 'Firebase', 'Auth'],
    replyCount: 3,
    solved: false,
    createdAt: daysAgo(1),
  },
]

export const SEED_LEADERBOARD = [
  { id: 'p1', name: 'Ayesha Khan', trustScore: 100, contributions: 35, badges: ['Top Mentor'] },
  { id: 'p2', name: 'Sara Noor', trustScore: 96, contributions: 28, badges: ['Fast Responder'] },
  { id: 'p3', name: 'Omar Farooq', trustScore: 92, contributions: 21, badges: ['Design Ally'] },
  { id: 'p4', name: 'Hassan Ali', trustScore: 88, contributions: 18, badges: ['Community Star'] },
]

/** Sample community replies for demo requests (local mode). Real answers = signed-in members posting replies. */
export const SEED_DEMO_REPLIES = {
  'preview-1': [
    {
      id: 'seed-preview-1-a',
      authorId: 'p1',
      authorName: 'Ayesha Khan',
      text: 'Try mobile-first: set a fluid type scale, use `clamp()` for hero height, and audit flex gaps on 375px width. Share a CodeSandbox link if you want a quick pass.',
      createdAt: daysAgo(2).toISOString(),
    },
    {
      id: 'seed-preview-1-b',
      authorId: 'p4',
      authorName: 'Hassan Ali',
      text: 'For cards, equal height + `object-fit: cover` on images usually fixes the “broken grid” feel on tablet.',
      createdAt: daysAgo(1).toISOString(),
    },
  ],
  'preview-2': [
    {
      id: 'seed-preview-2-a',
      authorId: 'p2',
      authorName: 'Sara Noor',
      text: 'Bump CTA contrast by one step, add one focal anchor (face or product), and repeat the CTA once at the bottom — posters scan in Z-patterns.',
      createdAt: daysAgo(4).toISOString(),
    },
  ],
  'preview-3': [
    {
      id: 'seed-preview-3-a',
      authorId: 'p1',
      authorName: 'Ayesha Khan',
      text: 'Lead with impact: 2–3 bullets with metrics, then projects with links. Keep it one page for internships unless you have strong research experience.',
      createdAt: daysAgo(11).toISOString(),
    },
  ],
  'preview-4': [
    {
      id: 'seed-preview-4-a',
      authorId: 'p2',
      authorName: 'Sara Noor',
      text: 'Double-check route guards vs Firebase `onAuthStateChanged` — often the first paint is unauthenticated and redirects fight each other.',
      createdAt: daysAgo(1).toISOString(),
    },
    {
      id: 'seed-preview-4-b',
      authorId: 'p3',
      authorName: 'Omar Farooq',
      text: 'Also confirm Firestore rules deployed: mismatch shows as permission errors that look like “build failed” in CI logs.',
      createdAt: daysAgo(1).toISOString(),
    },
    {
      id: 'seed-preview-4-c',
      authorId: 'p4',
      authorName: 'Hassan Ali',
      text: 'If you paste the exact error line from the pipeline, we can map it to auth vs bundler in one pass.',
      createdAt: daysAgo(1).toISOString(),
    },
  ],
}
