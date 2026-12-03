import { spawnSync } from 'node:child_process'
import { access, mkdir, mkdtemp, readdir, rename, rm, symlink, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { diagnose } from './diagnose.mjs'

const rawDirectories = ['artifacts/allure-results', 'artifacts/playwright']
const reports = 'artifacts/reports'
const current = 'artifacts/current'
const nextLink = 'artifacts/.next-current'

async function cleanRawResults() {
  await Promise.all(rawDirectories.map(path => rm(path, { recursive: true, force: true })))
}

await cleanRawResults()
await mkdir(rawDirectories[0], { recursive: true })
await mkdir(reports, { recursive: true })

let staging
let published = false
try {
  const test = spawnSync('npm', ['test'], { stdio: 'inherit' })
  try {
    if (test.status !== 0 && process.env.GEMINI_API_KEY) await diagnose()
  } catch (error) {
    console.warn('AI analysis unavailable:', error.message)
  }

  await writeFile('artifacts/allure-results/environment.properties', [
    'Commit=' + (process.env.TESTED_SHA || 'local checkout'),
    'Demo regression=' + (process.env.VITE_DEMO_REGRESSION === '1' ? 'enabled' : 'disabled'),
    'Playwright exit status=' + (test.status ?? 'unavailable'),
  ].join('\n') + '\n')

  staging = await mkdtemp(reports + '/run-')
  const report = spawnSync('npm', ['run', 'report', '--', '-o', staging], { stdio: 'inherit' })
  if (report.status !== 0) throw new Error('Allure generation failed')
  await access(staging + '/index.html')

  await rm(nextLink, { force: true })
  await symlink('reports/' + basename(staging), nextLink)
  await rename(nextLink, current)
  published = true
  process.exitCode = test.status ?? 1
  await rm('artifacts/report', { recursive: true, force: true })

  for (const name of await readdir(reports)) {
    if (name.startsWith('run-') && name !== basename(staging)) {
      await rm(reports + '/' + name, { recursive: true, force: true })
    }
  }
} finally {
  if (staging && !published) await rm(staging, { recursive: true, force: true })
  await rm(nextLink, { force: true })
  await cleanRawResults()
}
