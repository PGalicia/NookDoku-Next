// Refresh src/constants/villagers.json from the Nookipedia API.
//
//   npm run data:villagers
//
// Needs NOOKIPEDIA_API_KEY, read from .env.local (git-ignored) or the environment.
// The key is only used here, at development time. It is never bundled into the app.

import { writeFile } from 'node:fs/promises'

const API_URL = 'https://api.nookipedia.com/villagers'
const OUTPUT = new URL('../src/constants/villagers.json', import.meta.url)
const REQUIRED_STRINGS = ['name', 'url', 'image_url', 'species', 'personality', 'gender']

const apiKey = process.env.NOOKIPEDIA_API_KEY
if (!apiKey) {
  console.error('NOOKIPEDIA_API_KEY is not set. Add it to .env.local (see README).')
  process.exit(1)
}

const response = await fetch(API_URL, {
  headers: { 'X-API-KEY': apiKey, 'Accept-Version': '1.0.0' },
})
if (!response.ok) {
  console.error(`Nookipedia API responded ${response.status} ${response.statusText}`)
  process.exit(1)
}

const villagers = await response.json()
const problems = validate(villagers)
if (problems.length > 0) {
  console.error(`Refusing to write villagers.json:\n- ${problems.slice(0, 20).join('\n- ')}`)
  process.exit(1)
}

await writeFile(OUTPUT, JSON.stringify(villagers, null, 2) + '\n')
console.log(`Wrote ${villagers.length} villagers to src/constants/villagers.json`)

function validate(data) {
  if (!Array.isArray(data)) {
    return ['the response is not a list']
  }
  if (data.length < 400) {
    return [`only ${data.length} villagers; expected 400+`]
  }
  const problems = []
  const urls = new Set()
  data.forEach((villager, index) => {
    const label = villager?.name ?? `#${index}`
    for (const field of REQUIRED_STRINGS) {
      if (typeof villager?.[field] !== 'string' || villager[field] === '') {
        problems.push(`${label}: missing ${field}`)
      }
    }
    if (typeof villager?.id !== 'string') {
      problems.push(`${label}: id is not a string`)
    }
    if (!Array.isArray(villager?.appearances)) {
      problems.push(`${label}: appearances is not a list`)
    }
    if (urls.has(villager?.url)) {
      problems.push(`${label}: duplicate url ${villager.url}`)
    }
    urls.add(villager?.url)
  })
  return problems
}
