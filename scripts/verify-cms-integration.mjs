import { spawnSync } from 'node:child_process'

const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: process.cwd(), encoding: 'utf8', shell: false })
  if (result.status !== 0) {
    process.stdout.write(result.stdout || '')
    process.stderr.write(result.stderr || '')
    process.exit(result.status || 1)
  }
}

run(process.execPath, ['--env-file=.env', '--import', 'tsx', 'scripts/seed-cms.ts'])
run(process.execPath, ['--env-file=.env', '--import', 'tsx', 'scripts/seed-cms.ts'])
run(process.execPath, ['--env-file=.env', '--import', 'tsx', 'tests/cms-integration.ts'])
console.log('cms data integration checks passed')
