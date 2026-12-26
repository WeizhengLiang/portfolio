// Runs the design rules on a page in a real browser. The page is the first argument.
import { spawnSync } from 'node:child_process'
// The owner chose Lato, and the rule `overused-font` rejects it. Only this pair of rule and font may pass.
const allowed = f => f.antipattern === 'overused-font' && /^primary font: lato\b/i.test(f.snippet)
const { status, stdout } = spawnSync('impeccable', ['detect', '--json', process.argv[2]], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], shell: process.platform === 'win32' })
// 0 is a clean page and 2 a page with findings. Any other status means that the scan did not run.
if (status !== 0 && status !== 2) process.exit(status || 1)
const findings = JSON.parse(stdout), bad = findings.filter(f => !f.advisory && !allowed(f))
for (const f of findings) console.log(`${f.advisory ? 'advice ' : allowed(f) ? 'allowed' : 'problem'} ${f.antipattern}: ${f.snippet}`)
console.log(`${findings.length} findings, ${bad.length} problems`)
process.exit(bad.length ? 1 : 0)
