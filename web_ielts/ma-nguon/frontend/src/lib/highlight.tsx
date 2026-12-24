import React from 'react';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const IRREGULAR_FORMS: Record<string, string[]> = {
  be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
  become: ['became', 'becoming'],
  begin: ['began', 'begun', 'beginning'],
  break: ['broke', 'broken', 'breaking'],
  bring: ['brought', 'bringing'],
  build: ['built', 'building'],
  buy: ['bought', 'buying'],
  catch: ['caught', 'catching'],
  choose: ['chose', 'chosen', 'choosing'],
  come: ['came', 'coming'],
  cut: ['cutting'],
  do: ['does', 'did', 'done', 'doing'],
  draw: ['drew', 'drawn', 'drawing'],
  drink: ['drank', 'drunk', 'drinking'],
  drive: ['drove', 'driven', 'driving'],
  eat: ['ate', 'eaten', 'eating'],
  fall: ['fell', 'fallen', 'falling'],
  feel: ['felt', 'feeling'],
  fight: ['fought', 'fighting'],
  find: ['found', 'finding'],
  fly: ['flew', 'flown', 'flying'],
  forget: ['forgot', 'forgotten', 'forgetting'],
  forgive: ['forgave', 'forgiven', 'forgiving'],
  freeze: ['froze', 'frozen', 'freezing'],
  get: ['got', 'gotten', 'getting'],
  give: ['gave', 'given', 'giving'],
  go: ['goes', 'went', 'gone', 'going'],
  grow: ['grew', 'grown', 'growing'],
  have: ['has', 'had', 'having'],
  hear: ['heard', 'hearing'],
  hide: ['hid', 'hidden', 'hiding'],
  hit: ['hitting'],
  hold: ['held', 'holding'],
  keep: ['kept', 'keeping'],
  know: ['knew', 'known', 'knowing'],
  lead: ['led', 'leading'],
  leave: ['left', 'leaving'],
  lend: ['lent', 'lending'],
  let: ['letting'],
  lie: ['lay', 'lain', 'lying'],
  lose: ['lost', 'losing'],
  make: ['made', 'making'],
  mean: ['meant', 'meaning'],
  meet: ['met', 'meeting'],
  pay: ['paid', 'paying'],
  put: ['putting'],
  read: ['reading'],
  ride: ['rode', 'ridden', 'riding'],
  ring: ['rang', 'rung', 'ringing'],
  rise: ['rose', 'risen', 'rising'],
  run: ['ran', 'running'],
  say: ['said', 'saying'],
  see: ['saw', 'seen', 'seeing'],
  sell: ['sold', 'selling'],
  send: ['sent', 'sending'],
  set: ['setting'],
  shake: ['shook', 'shaken', 'shaking'],
  show: ['showed', 'shown', 'showing'],
  shut: ['shutting'],
  sing: ['sang', 'sung', 'singing'],
  sit: ['sat', 'sitting'],
  sleep: ['slept', 'sleeping'],
  speak: ['spoke', 'spoken', 'speaking'],
  spend: ['spent', 'spending'],
  stand: ['stood', 'standing'],
  steal: ['stole', 'stolen', 'stealing'],
  swim: ['swam', 'swum', 'swimming'],
  take: ['took', 'taken', 'taking'],
  teach: ['taught', 'teaching'],
  tear: ['tore', 'torn', 'tearing'],
  tell: ['told', 'telling'],
  think: ['thought', 'thinking'],
  throw: ['threw', 'thrown', 'throwing'],
  understand: ['understood', 'understanding'],
  wake: ['woke', 'woken', 'waking'],
  wear: ['wore', 'worn', 'wearing'],
  win: ['won', 'winning'],
  write: ['wrote', 'written', 'writing'],
  good: ['better', 'best'],
  bad: ['worse', 'worst'],
  child: ['children'],
  foot: ['feet'],
  tooth: ['teeth'],
  man: ['men'],
  woman: ['women'],
  person: ['people'],
  mouse: ['mice'],
};

function expandTokenVariants(token: string): string[] {
  const lower = token.toLowerCase();
  const variants = new Set<string>([token, lower]);

  const irregulars = IRREGULAR_FORMS[lower];
  if (irregulars) {
    for (const form of irregulars) {
      variants.add(form);
    }
  }

  if (lower.length >= 2) {
    variants.add(`${lower}s`);
    variants.add(`${lower}es`);
    variants.add(`${lower}ed`);
    variants.add(`${lower}ing`);

    if (lower.endsWith('e') && lower.length >= 3) {
      variants.add(`${lower}d`);
      variants.add(`${lower.slice(0, -1)}ing`);
      variants.add(`${lower}r`);
      variants.add(`${lower}st`);
    }
    if (lower.endsWith('y') && lower.length >= 3 && !/[aeiou]y$/.test(lower)) {
      const stem = lower.slice(0, -1);
      variants.add(`${stem}ies`);
      variants.add(`${stem}ied`);
      variants.add(`${stem}ier`);
      variants.add(`${stem}iest`);
    }
    if (lower.length >= 3 && /[^aeiou][aeiou][bcdfglmnprstz]$/.test(lower)) {
      const last = lower[lower.length - 1];
      variants.add(`${lower}${last}ing`);
      variants.add(`${lower}${last}ed`);
      variants.add(`${lower}${last}er`);
      variants.add(`${lower}${last}est`);
    }
  }

  return Array.from(variants).sort((a, b) => b.length - a.length);
}

function buildTargetPatterns(target: string): RegExp | null {
  const clean = target.trim();
  if (!clean) return null;

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    const pattern = expandTokenVariants(words[0]).map(escapeRegExp).join('|');
    return new RegExp(`(\\b(?:${pattern})\\b)`, 'gi');
  }

  const [first, ...rest] = words;
  const firstPattern = expandTokenVariants(first).map(escapeRegExp).join('|');
  const restEsc = rest.map(escapeRegExp).join('\\s+');
  return new RegExp(`(\\b(?:${firstPattern})\\s+${restEsc}\\b)`, 'gi');
}

export function renderHighlightedExample(
  sentence: string,
  targetWord: string
): React.ReactNode {
  const regex = buildTargetPatterns(targetWord);
  if (!regex) return sentence;

  const parts = sentence.split(regex);
  if (parts.length === 1) return sentence;

  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <strong
          key={idx}
          className="font-semibold text-[#0d7c71] dark:text-[#55ded0] bg-[#d3f6f2] dark:bg-[#2ac8bb]/20 px-1 rounded"
        >
          {part}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
