// The Game design route. Every claim here comes from facts.json. `test` is a todo id while the answer is missing.
type Idea = { id: string; name: string; meta: string; world: string; detail: string; cross: string; prop: string; link?: [string, string] }
// A lead piece gets its own section. The others appear only in the crossing.
export type Piece = Idea & {
  lead: true; worldLong: string; detailLong: string
  test: { text: string } | { todo: string }; media: { video: string; alt: string } | { todo: string }
}
export const pieces: (Piece | (Idea & { lead: false }))[] = [
  {
    id: 'dance', prop: 'dance', lead: true, name: 'All Good Things', meta: 'Gameplay tools programmer. USC thesis team, September 2025 to April 2026.',
    world: 'A dance show', detail: 'A camera that sees your pose',
    worldLong: 'Choreographers set the moves to music, and the music sets the pace.', detailLong: 'A webcam can tell when your pose is right.',
    cross: 'Relax as soon as the camera sees your pose. The next move still starts on the beat.',
    test: { todo: 'test-dance' }, media: { todo: 'footage-dance' }, link: ['Visit the team page', 'https://www.linkedin.com/company/all-good-things-scheherazadegames']
  },
  {
    id: 'stars', prop: 'stars', lead: true, name: 'Fly Me 2 the Stars', meta: 'Technical designer, team of two. February to May 2026.',
    world: 'A space story', detail: 'Photos that reveal hidden things',
    worldLong: 'You explore space to follow a story. Each planet hides three discoveries.', detailLong: 'You fly, enter orbit and take photos. Changing the exposure reveals hidden objects.',
    cross: 'The story moves on when you reach orbit or photograph a discovery, in any order.',
    test: { todo: 'test-stars' }, media: { todo: 'footage-stars' }
  },
  {
    id: 'dung', prop: 'dung', lead: true, name: 'Dungball Domination', meta: 'Gameplay programmer, team of 10. Ludum Dare 56, October 2024.',
    world: 'A farm that wronged you', detail: 'A ball that rolls',
    worldLong: 'A farmer trampled your dung ball. You take revenge on the farm.', detailLong: 'You are a beetle, and you roll a ball.',
    cross: 'The ball grows when it collects dung and shrinks as it rolls.',
    test: { text: 'A player asked for a ball that grows. I changed the rules within a week.' },
    media: { video: '/media/dungball', alt: 'A beetle rolls a shiny ball across a wooden floor while the farmer watches' }, link: ['See the game page', 'https://ldjam.com/events/ludum-dare/56/dungball-domination']
  },
  {
    id: 'doodle', prop: 'doodle', lead: false, name: 'Doodle Cards', meta: 'Technical director. February to May 2026.',
    world: 'A party around one screen', detail: 'A phone you can tap',
    cross: 'The first card travels from the shared screen to your phone. Tap it, and it flips.',
    link: ['See the game', 'https://www.asa-games.com/doodle-cards/']
  }
]
export const beliefs: { say: string; because: string; proof?: string; where?: string; todo?: string }[] = [
  { say: 'People hate to be taught.', because: 'So I show where to look, and the player does the rest.', where: 'Doodle Cards', proof: 'The first card travels to your phone, and a tap flips it. Later rounds use a short reminder.' },
  { say: '“So what?”', because: 'If a story or an event doesn’t change how you play, it isn’t finished.', where: 'Masterworks Studios', proof: 'Enemies keep the target they planned. Step out of reach, and they miss.' },
  { say: 'The story waits for the player.', because: 'It moves when they do something, in the order they choose.', where: 'Fly Me 2 the Stars', proof: 'Dialogue moves on when you enter orbit or photograph a discovery. The three discoveries on a planet have no fixed order.' },
  { say: 'The same pattern ends the game.', because: 'When a player sees only one pattern, new modes don’t help.', todo: 'proof-pattern' },
  { say: 'Say why.', because: 'People accept a strange choice when they hear the reason, even if the reason is “it’s fun”.', todo: 'proof-why' }
]
export const tests: { ask: string; did: string; where: string; todo?: string }[] = [
  { ask: 'Which version of this battle is better?', did: 'I built a design lab. Designers change a Google Sheet, reload it, and replay the same battle to compare.', where: 'Final Spark', todo: 'footage-lab' },
  { ask: 'Does this one move fit the music?', did: 'With the choreographers, I built a tool that jumps to any of the 402 steps, so they can test one move against the music.', where: 'All Good Things' },
  { ask: 'Can a player who misses a move learn it?', did: 'I built the first practice loop. It takes the player back to the move they missed.', where: 'All Good Things' },
  { ask: 'Can players see who is in danger?', did: 'They could miss the old attack warning. I moved a thicker red outline inside the yellow ring, so one hex shows both the threat and the selected hero.', where: 'Masterworks Studios', todo: 'test-warning' }
]
