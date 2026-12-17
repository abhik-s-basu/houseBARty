// A party's address is <ingredient>-<vibe>-<5 random characters>, e.g. jamun-jhakaas-k7m2x.
// The two words give it a name people can say ("Jamun Jhakaas"); the tail keeps strangers from
// guessing their way into a party. Used by the site and by the Netlify functions.
export const ROOM_ING = [
  ['jamun', 'जामुन'], ['kokum', 'कोकम'], ['nimbu', 'नींबू'], ['pudina', 'पुदीना'], ['imli', 'इमली'],
  ['aam', 'आम'], ['amrood', 'अमरूद'], ['kesar', 'केसर'], ['elaichi', 'इलायची'], ['adrak', 'अदरक'],
  ['mirchi', 'मिर्ची'], ['gulab', 'गुलाब'], ['paan', 'पान'], ['chai', 'चाय'], ['santra', 'संतरा'],
  ['anaar', 'अनार'], ['tulsi', 'तुलसी'], ['saunf', 'सौंफ'], ['thandai', 'ठंडाई'], ['jaljeera', 'जलजीरा'],
]

export const ROOM_VIBE = [
  ['jhakaas', 'झकास'], ['dhamaka', 'धमाका'], ['mast', 'मस्त'], ['chaska', 'चसका'], ['tadka', 'तड़का'],
  ['toofan', 'तूफ़ान'], ['jalwa', 'जलवा'], ['bindaas', 'बिंदास'], ['rangeela', 'रंगीला'], ['patakha', 'पटाखा'],
  ['chatpata', 'चटपटा'], ['josh', 'जोश'], ['dhoom', 'धूम'], ['masti', 'मस्ती'], ['nakhra', 'नखरा'],
  ['thanda', 'ठंडा'], ['garam', 'गरम'], ['zabardast', 'ज़बरदस्त'], ['kadak', 'कड़क'],
]

// No 0, o, 1 or l, so nobody misreads a link that was typed out
export const ROOM_TAIL = 'abcdefghijkmnpqrstuvwxyz23456789'
export const ROOM_TAIL_LEN = 5

const cap = (s) => s[0].toUpperCase() + s.slice(1)

// jamun-jhakaas-k7m2x -> { latin: 'Jamun Jhakaas', hindi: 'जामुन झकास' }
export function roomName(id = '') {
  const [a, b] = id.split('-')
  const ing = ROOM_ING.find((w) => w[0] === a)
  const vibe = ROOM_VIBE.find((w) => w[0] === b)
  if (!ing || !vibe) return null
  return { latin: `${cap(a)} ${cap(b)}`, hindi: `${ing[1]} ${vibe[1]}` }
}
