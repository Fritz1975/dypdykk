// Felles normalisering for spillet og bankbyggeren, så svar og fasit alltid sammenlignes likt.
// «København», «Kobenhavn» og «KØBENHAVN» blir like; tegnsetting og «the» foran fjernes.
var norm = s => String(s).toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/aa/g, 'a').replace(/[^a-z0-9 ]/g, ' ')
  .replace(/^\s*the\s+/, ' ').replace(/\s+/g, ' ').trim();
// Bøyde former («løven», «løver», «eplene») sammenlignes på stammen, bare for ord på minst fem bokstaver
var stem = s => s.split(' ').map(w => w.length >= 5 ? w.replace(/(ene|ane|ene|er|en|et|ar|a|e|s)$/, '') : w).join(' ');
if (typeof module !== 'undefined') module.exports = { norm, stem };
