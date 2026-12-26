import facts from './facts.json'
import routeFacts from './routes.json'
import todo from './todo.json'

export type RouteId = 'engineering' | 'design' | 'ai'
export type Fact = (typeof facts)[number]
export const routes: { id: RouteId; name: string; find: string; title: string; best: string; where: string }[] = [
  { id: 'engineering', name: 'Engineering', title: 'How I build it', find: 'Systems, algorithms and tools: how they work, and why I built them that way.', best: 'A battle save went from 61,909 to 13,180 bytes. I store the setup, the random seed and the inputs, not the battle.', where: 'Masterworks Studios' },
  { id: 'design', name: 'Game design', title: 'A good idea stands where two lines cross', find: 'My design philosophy, and the games, tests and experiments behind it.', best: 'A player asked for a ball that grows. Within a week, it grew when it collected dung and shrank as it rolled.', where: 'Dungball Domination' },
  { id: 'ai', name: 'AI', title: 'How I make AI prove it', find: 'Bots I trained, agents I work with, and the tests that keep both honest.', best: 'I trained an AI to play a 1v1 card game. Its win rate against the hardest bot rose from 26.5% to 45.4% over 392 matches.', where: 'Masterworks of Horror' }
]
export const resume = 'https://weizhengliang.github.io/file/WEIZHENG%20LIANG%20RESUME.pdf'
export const factsFor = (id: RouteId): Fact[] => routeFacts[id].map(f => facts.find(x => x.id === f)!)
export const byProject = (list: Fact[]) => [...Map.groupBy(list, f => f.project).values()]
export const bold = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
export const need = (id: string) => { const t = todo.find(x => x.id === id); if (!t) throw new Error(`No todo entry "${id}" in src/data/todo.json`); return t }
