// Refresh original provider artwork; never generate substitute badge designs.
import fs from 'node:fs/promises'
import path from 'node:path'

const root = 'public/assets/certificates/learning-badges'
await fs.mkdir(root, { recursive: true })
const manifest = {}
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw Error(`${response.status}: ${url}`)
  return response
}
async function save(title, url, source, filename, credentialUrl) {
  const response = await get(url)
  const bytes = Buffer.from(await response.arrayBuffer())
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const isSvg = bytes.toString('utf8', 0, 1000).includes('<svg')
  if (!isPng && !isSvg) throw Error(`Unexpected image format: ${url}`)
  await fs.writeFile(path.join(root, filename), bytes)
  manifest[title] = { image: `/assets/certificates/learning-badges/${filename}`, artworkUrl: url, source, ...(credentialUrl ? { credentialUrl } : {}) }
}

const credlySource = 'https://www.credly.com/users/muni-prasad.e7fc82d9/badges.json'
const credly = await (await get(credlySource)).json()
for (const title of ['Create Your First Gemini Application', 'Generative AI: Prompt Engineering', 'Introduction to HTML, CSS, & JavaScript', 'Software Engineering Essentials']) {
  const badge = credly.data.find(item => item.badge_template.name === title)
  if (!badge) throw Error(`Missing badge: ${title}`)
  await save(title, badge.image_url, credlySource, `credly-${badge.id}.png`, `https://www.credly.com/badges/${badge.id}/public_url`)
}

const google = [
  ['Arcade - GEAR', 'community/gear/arcade'],
  ['Get Certified application', 'community/get-certified'],
  ['Gemini Agent Ready', 'community/gear'],
  ['5-Day AI Agents: Intensive Vibe Coding Course With Google', 'events/cloud/five-day-ai-agents'],
  ['Google Skills', 'skillsboost/earned-badge'],
  ['Joined the Google Developer Program', 'profile/created-profile'],
]
for (const [title, slug] of google) {
  const source = `https://developers.google.com/profile/badges/${slug}`
  const html = await (await get(source)).text()
  const image = html.match(/<img[^>]*class="badge-icon[^>]*src="([^"]+)"/)
  if (!image) throw Error(`Missing artwork: ${title}`)
  await save(title, image[1], source, `google-${slug.replaceAll('/', '-')}${path.extname(new URL(image[1]).pathname)}`)
}

const slugs = [
  'develop-unit-tests-using-github-copilot-tools', 'developer-use-cases-for-ai-with-github-copilot',
  'github-copilot-management-and-customizations', 'github-copilot-across-environments',
  'advanced-github-copilot', 'introduction-copilot-spaces', 'introduction-copilot-python',
  'introduction-copilot-javascript', 'code-reviews-pull-requests-github-copilot', 'mcp-server',
  'github-copilot-code-agent', 'github-copilot-agent-mode', 'introduction-prompt-engineering-with-github-copilot',
  'introduction-to-github-copilot', 'responsible-ai-with-github-copilot', 'fundamentals-generative-ai',
  'design-implement-rag-with-sql', 'design-implement-intelligent-search-with-sql',
  'design-implement-models-embeddings-with-sql', 'design-implement-sql-solutions-ai-assisted-tools',
  'implement-programmability-objects', 'write-advanced-sql-code', 'design-implement-database-objects',
]
const data = await fs.readFile('src/data/learningBadges.ts', 'utf8')
const microsoft = data.slice(data.indexOf('const microsoft:'), data.indexOf('// Compare'))
const titles = [...microsoft.matchAll(/\['([^']+)', '[A-Z0-9]+'\]/g)].map(match => match[1])
if (titles.length !== slugs.length) throw Error('Microsoft title and module counts differ')
const downloaded = new Map()
for (const [index, slug] of slugs.entries()) {
  const source = `https://learn.microsoft.com/en-us/training/modules/${slug}/`
  const html = await (await get(source)).text()
  const uid = html.match(/<meta name="uid" content="([^"]+)"/)
  if (!uid) throw Error(`Missing module UID: ${source}`)
  const catalog = await (await get(`https://learn.microsoft.com/api/catalog/?uid=${encodeURIComponent(uid[1])}`)).json()
  const learningModule = catalog.modules.find(item => item.uid === uid[1])
  if (!learningModule?.icon_url) throw Error(`Missing icon: ${uid[1]}`)
  let filename = downloaded.get(learningModule.icon_url)
  if (!filename) {
    filename = `microsoft-${downloaded.size + 1}${path.extname(new URL(learningModule.icon_url).pathname)}`
    await save(titles[index], learningModule.icon_url, source, filename)
    downloaded.set(learningModule.icon_url, filename)
  } else {
    manifest[titles[index]] = { image: `/assets/certificates/learning-badges/${filename}`, artworkUrl: learningModule.icon_url, source }
  }
}
await fs.writeFile('src/data/learningBadgeArtwork.json', `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Saved ${Object.keys(manifest).length} badge mappings and ${google.length + 4 + downloaded.size} original images.`)
