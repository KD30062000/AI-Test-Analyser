import { spawn } from 'node:child_process'
import cron from 'node-cron'

cron.schedule('*/15 * * * *', () => new Promise(resolve => {
  console.log(new Date().toISOString(), 'Starting scheduled Playwright run')
  const run = spawn('flock', ['-n', '-E', '75', 'artifacts/.triage.lock', 'npm', 'run', 'triage'], {
    stdio: 'inherit',
  })
  run.once('error', error => {
    console.error('Could not start test runner:', error.message)
    resolve()
  })
  run.once('close', code => {
    console.log(code === 75 ? 'Skipped because a run is in progress.' : 'Test run exited with status ' + code)
    resolve()
  })
}), { noOverlap: true })

console.log('Playwright scheduled every 15 minutes.')
