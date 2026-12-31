import { certifications } from './profile'
import artworkData from './learningBadgeArtwork.json'

const badgeArtwork: Record<string, { image: string; credentialUrl?: string }> = artworkData

type LearningBadge = {
  title: string
  issuer: string
  url: string
  description: string
  image: string
  category: string
}

const credlyProfile = 'https://www.credly.com/users/muni-prasad.e7fc82d9/badges/credly'
const googleProfile = 'https://g.dev/muniprasad_k'
const microsoftAchievement = 'https://learn.microsoft.com/en-us/users/muniprasadk-9762/achievements/print/'

const credly: LearningBadge[] = [
  { title: 'Create Your First Gemini Application', issuer: 'Google Cloud', url: credlyProfile, description: 'Issued December 29, 2026. View in the public Credly badge wallet.', image: '', category: 'Learning badge' },
  { title: 'Generative AI: Prompt Engineering', issuer: 'Coursera', url: credlyProfile, description: 'Issued August 1, 2026. View in the public Credly badge wallet.', image: '', category: 'Learning badge' },
  { title: 'Introduction to HTML, CSS, & JavaScript', issuer: 'Coursera', url: credlyProfile, description: 'Issued July 31, 2026. View in the public Credly badge wallet.', image: '', category: 'Learning badge' },
  { title: 'Software Engineering Essentials', issuer: 'Coursera', url: credlyProfile, description: 'Issued July 31, 2026. View in the public Credly badge wallet.', image: '', category: 'Learning badge' },
]

const google: LearningBadge[] = [
  ['Arcade - GEAR', 'December 29, 2026'],
  ['Get Certified application', 'August 19, 2026'],
  ['Gemini Agent Ready', 'July 31, 2026'],
  ['5-Day AI Agents: Intensive Vibe Coding Course With Google', 'July 19, 2026'],
  ['Google Skills', 'July 18, 2026'],
  ['Joined the Google Developer Program', 'December 22, 2024'],
].map(([title, date]) => ({ title, issuer: 'Google Developer Program', url: googleProfile, description: `Developer-program badge earned ${date}. View on the public Google profile; this is not a professional certification.`, image: '', category: 'Program badge' }))

const microsoft: LearningBadge[] = [
  ['Develop unit tests using GitHub Copilot tools', '7DH93KQZ'],
  ['Developer use cases for AI with GitHub Copilot', '9AD4B32U'],
  ['Management and customization considerations with GitHub Copilot', 'QLXWN2JE'],
  ['GitHub Copilot Across Environments: IDE, Chat, GitHub.com, Command Line Techniques, and the GitHub Copilot App', 'CRBP4JJ9'],
  ['Using advanced GitHub Copilot features', 'QLXWN82E'],
  ['Introduction to Copilot Spaces', 'VSNH8GEM'],
  ['Using GitHub Copilot with Python', 'VSNHCS4M'],
  ['Using GitHub Copilot with JavaScript', 'H2SDPA28'],
  ['Leveling up code reviews and pull requests with GitHub Copilot', 'AB3C5ML7'],
  ['Introduction to MCP Server', 'U7JKM9A3'],
  ['Accelerate development with GitHub Copilot Cloud Agent', '9AD4VKCU'],
  ['Building applications with GitHub Copilot agent mode', '4CAXHNFK'],
  ['Introduction to prompt engineering with GitHub Copilot', 'CRBP2RM9'],
  ['Introduction to GitHub Copilot', 'WMLTPHHN'],
  ['Responsible AI with GitHub Copilot', '9AD42EGU'],
  ['Introduction to generative AI and agents', 'XPDSCWWY'],
  ['Design and implement RAG with SQL', 'WM44ZH7N'],
  ['Design and implement intelligent search with SQL', 'BUWWL44D'],
  ['Design and implement models and embeddings with SQL', 'NQKKRH3F'],
  ['Implement SQL solutions by using AI-assisted tools', 'H2EQDFX8'],
  ['Implement programmability objects with SQL', '8VPED28W'],
  ['Write advanced T-SQL code', 'H2EQ47U8'],
  ['Design and implement database objects with SQL', 'JHFNFUAT'],
].map(([title, id], index) => ({ title, issuer: 'Microsoft Learn', url: microsoftAchievement + id, description: `Module badge earned ${index < 15 ? 'September 13' : index === 15 ? 'July 23' : 'July 22'}, 2026. View the individual achievement record.`, image: '', category: 'Module badge' }))

// Compare both titles and individual credential URLs across all sections.
// Profile-wallet links are shared by different badges, so only deduplicate those by title.
const normalizeTitle = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, '')
const titles = new Set(certifications.map(item => normalizeTitle(item.title)))
const urls = new Set(certifications.map(item => item.url.replace(/\/$/, '')))
const wallets = new Set([credlyProfile, googleProfile])

export const learningBadgeGroups = [
  { title: 'Credly badges', description: 'Additional badges from my Credly wallet. Credentials already listed above are shown only once.', items: credly },
  { title: 'Google badges', description: 'Google Developer Program learning, participation and community badges.', items: google },
  { title: 'Microsoft Learn badges', description: 'Verified module achievements, separate from professional certifications.', items: microsoft },
].map(group => ({ ...group, items: group.items.filter(item => {
  const title = normalizeTitle(item.title)
  const url = item.url.replace(/\/$/, '')
  if (titles.has(title) || (!wallets.has(item.url) && urls.has(url))) return false
  titles.add(title)
  if (!wallets.has(item.url)) urls.add(url)
  return true
}).map(item => {
  const artwork = badgeArtwork[item.title]
  return { ...item, image: artwork?.image || '', url: artwork?.credentialUrl || item.url }
}) }))
