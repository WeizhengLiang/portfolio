// Lists what the site still waits for. With --launch, it fails while anything is missing.
import todo from '../src/data/todo.json' with { type: 'json' }
for (const t of todo) console.log(`${t.kind.padEnd(6)} ${t.id.padEnd(16)} ${t.title}: ${t.ask}`)
console.log(`${todo.length} open`)
if (process.argv.includes('--launch') && todo.length) process.exit(1)
