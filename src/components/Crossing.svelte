<script lang="ts">
  // Pick what the world asks for and what the detail can do. The two tapes move, and the result says what I made where they cross.
  import { onMount } from 'svelte'
  import { animate } from 'motion'
  type Item = { id: string; name: string; world: string; detail: string; cross: string }
  let { items, figure }: { items: Item[]; figure: string } = $props()
  let world = $state(0), detail = $state(0)
  let box: HTMLElement, mark: HTMLElement
  let ends = $state<number[] | null>(null), at = $state({ x: 0, y: 0, down: false })
  const made = $derived(world === detail ? items[world] : null)
  const lower = (s: string) => s[0].toLowerCase() + s.slice(1)
  const REACH = 1.22
  const line = (i: number) => ends && [ends[i], ends[i + 1], ends[i] + (at.x - ends[i]) * REACH, ends[i + 1] + (at.y - ends[i + 1]) * REACH]
  const measure = () => {
    const b = box.getBoundingClientRect(), m = mark.getBoundingClientRect(), down = m.top - b.top > b.height * 0.5
    at = { x: m.left - b.left + m.width / 2, y: m.top - b.top + m.height / 2, down }
    return [...box.querySelectorAll<HTMLElement>('label:has(:checked)')].flatMap(l => { const r = l.getBoundingClientRect(); return down ? [r.left - b.left + r.width / 2, r.bottom - b.top - 6] : [r.right - b.left - 6, r.top - b.top + r.height / 2] })
  }
  const move = () => requestAnimationFrame(() => {
    const from = ends, to = measure()
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) { ends = to; return }
    animate(0, 1, { type: 'spring', duration: 0.55, bounce: 0.25, onUpdate: t => (ends = from.map((f, i) => f + (to[i] - f) * t)) })
  })
  onMount(() => { const ro = new ResizeObserver(() => (ends = measure())); ro.observe(box); return () => ro.disconnect() })
</script>

<div class="toy" bind:this={box}>
  <svg aria-hidden="true">
    {#if ends}{#each [0, 2] as i}{@const l = line(i)!}<line class={i ? 'detail' : 'world'} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />{/each}{/if}
  </svg>
  <fieldset class="world">
    <legend>From the world down</legend>
    {#each items as it, i}<label><input type="radio" name="world" value={i} bind:group={world} onchange={move} />{it.world}</label>{/each}
  </fieldset>
  <fieldset class="detail">
    <legend>From the details up</legend>
    {#each items as it, i}<label><input type="radio" name="detail" value={i} bind:group={detail} onchange={move} />{it.detail}</label>{/each}
  </fieldset>
  <div class="mark" id="cross" bind:this={mark}><div class="me" aria-hidden="true">{@html figure}</div></div>
  <div class="result" aria-live="polite">
    {#if made}
      <p class="wide">{made.name}</p><p>{made.cross}</p>
    {:else}
      <p class="wide">Not made yet</p><p>{items[world].world}, with {lower(items[detail].detail)}. What would you do with it?</p>
      <button type="button" onclick={() => { detail = world; move() }}>Show {items[world].name}</button>
    {/if}
  </div>
</div>

<style>
  .toy{position:relative;display:grid;grid-template-columns:minmax(0,350px) minmax(120px,1fr) minmax(0,400px);grid-template-rows:auto auto;gap:34px 0;align-items:center}
  svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
  line{stroke-width:20}.world{--c:#8fd3ff}.detail{--c:var(--design)}line{stroke:var(--c)}
  fieldset{position:relative;grid-column:1;display:grid;gap:8px}
  legend{font-family:Anybody,sans-serif;font-weight:800;font-stretch:115%;font-size:20px;line-height:1.2;padding:0 0 10px;color:#fff}
  label{position:relative;display:flex;align-items:center;min-height:44px;padding:8px 14px;background:var(--floor);border:2px solid #fff;color:#fff;font-weight:600;line-height:1.25;cursor:pointer}
  label:hover{background:var(--seam)}label:has(:checked){background:var(--c);border-color:var(--c);color:var(--night)}
  label:has(:focus-visible){outline:3px solid var(--yellow);outline-offset:3px}
  input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
  .mark{position:relative;grid-column:2;grid-row:1/3;justify-self:end;width:40px;height:20px;margin-right:clamp(24px,5vw,84px)}
  .me{transition:opacity .12s;position:absolute;left:50%;bottom:4px;width:84px;height:154px;margin-left:-42px}
  .mark:global(.left) .me{opacity:0}
  .result{position:relative;grid-column:3;grid-row:1/3;display:grid;gap:12px;padding-left:12px;min-height:190px;align-content:center;color:#fff;font-size:21px;line-height:1.4;font-weight:600}
  .result .wide{font-weight:850;font-stretch:125%;font-size:clamp(25px,2.600vw,35px)}
  button{justify-self:start;font:inherit;font-size:18px;min-height:44px;padding:8px 16px;background:#fff;color:var(--night);border:0;cursor:pointer}
  @media(max-width:900px){
    .toy{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px;align-items:start}
    .world{grid-column:1}.detail{grid-column:2}fieldset{grid-row:1;grid-template-rows:auto}
    legend{font-size:16px;min-height:50px}label{padding:8px 10px;font-size:16px;min-height:66px}
    .mark{grid-column:1/-1;grid-row:2;justify-self:center;margin:120px 0 64px}.me{width:66px;height:121px;margin-left:-33px}
    .result{grid-column:1/-1;grid-row:3;padding:0;min-height:176px;align-content:start;justify-items:center;text-align:center;font-size:19px}button{justify-self:center}
  }
</style>
