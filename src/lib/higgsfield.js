import { INGREDIENTS } from '../data/ingredients.js'

const ACTION = {
  rim: 'a hand runs a lime wedge around the rim, then dips the glass rim into a plate of',
  ice: 'ice cubes tumble into the glass in slow motion, bouncing and clinking',
  muddle: 'a wooden muddler presses down gently on',
  pour: 'a bottle tilts and pours a smooth stream of',
  top: 'chilled fizzy soda is poured in, bubbles racing up through',
  stir: 'a long bar spoon stirs the drink in slow circles, colours swirling together',
  shake: 'a steel cocktail shaker is shaken hard, frost forming on the outside, filled with',
  blend: 'a mixer-grinder jar whirls crushed ice into a slush with',
  strain: 'the shaker tips and strains a silky stream of',
  garnish: 'the garnish is placed on the rim with a playful little bounce:',
  chill: 'a frosty glass comes out of the freezer, cold mist rolling off it',
}


const GLASS = { highball: 'tall highball glass', rocks: 'short rocks glass', coupe: 'stemmed coupe glass', jar: 'mason jar', mug: 'glass mug', wine: 'big balloon wine glass' }

export function stepPrompt(drink, i) {
  const s = drink.steps[i]
  const names = (s.ing || []).map((id) => INGREDIENTS[id].name.toLowerCase()).join(', ')
  const what = s.a === 'garnish' ? s.t.replace(/\.$/, '').toLowerCase() : names
  return [
    `Vertical 9:16 macro shot, ${drink.name} cocktail being made in a ${GLASS[drink.glass]}.`,
    `${ACTION[s.a][0].toUpperCase()}${ACTION[s.a].slice(1)}${what && !['ice', 'stir', 'chill'].includes(s.a) ? ' ' + what : ''}.`,
    `The finished drink is ${drink.hue || 'colourful'}. Set on a colourful Indian house-party kitchen counter at night: fairy lights, steel tumbler, a bowl of chakna, soft bokeh.`,
    'Playful Gen Z aesthetic, bright saturated colours, clean composition, smooth slow motion, no text, no faces.',
  ].join(' ')
}
