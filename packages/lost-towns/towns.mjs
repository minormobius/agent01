// Spelling -> town. Coordinates: CIGS v.1 (Rattenborg et al., CC BY 4.0), read from ur/data/sites.json by name.
// `test: true` = hidden in turn by the test. No `at` = place unknown or disputed.
export const TOWNS = {
  Umma: { re: /^umma\{ki\}$/, at: 'Umma', test: true },
  Nippur: { re: /^nibru\{ki\}$/, at: 'Nippur', test: true },
  Ur: { re: /^uri(5|2)\{ki\}$/, at: 'Ur', test: true },
  Uruk: { re: /^unu\{ki\}$/, at: 'Uruk', test: true },
  Girsu: { re: /^gir2-su\{ki\}$/, at: 'Girsu', test: true },
  Adab: { re: /^adab\{ki\}$/, at: 'Adab', test: true },
  Zabalam: { re: /^zabala\d?\{ki\}$/, at: 'Zabalam', test: true },
  Lagash: { re: /^lagasz\{ki\}$/, at: 'Lagaš', test: true },
  Nigin: { re: /^nigin6\{ki\}$/, at: 'Nigin', test: true },
  Eridu: { re: /^eridu\{ki\}$/, at: 'Eridu', test: true },
  Isin: { re: /^(i3-si-in|isin2)(\{si\})?\{ki\}$/, at: 'Isin', test: true },
  PuzrishDagan: { re: /^puzur4-isz-\{d\}da-gan(\{ki\})?$/, at: 'Puzriš-Dagan', test: true },
  Tummal: { re: /^(tum-ma-al|tum-malx\(TUR3\))(\{ma\})?(\{ki\})?$/, at: 'Tummal', test: true },
  Shuruppak: { re: /^szuruppak\{ki\}$/, at: 'Šuruppak', test: true },
  Kish: { re: /^kisz\{ki\}$/, at: 'Kiš', test: true },
  Babylon: { re: /^babilax?(\(\|DIN\.TIR\|\))?(-ma)?\{ki\}$/, at: 'Babylon', test: true },
  Sippar: { re: /^zimbir\{ki\}$/, at: 'Sippar', test: true },
  Kutha: { re: /^gu2-du8-a\{ki\}$/, at: 'Gudua', test: true },
  Eshnunna: { re: /^(asz2|esz3)-nun(-na)?\{ki\}$/, at: 'Ešnuna', test: true },
  Marad: { re: /^(mar2-da|marad2)\{ki\}$/, at: 'Marad', test: true },
  Der: { re: /^\|BAD3\.AN\|\{ki\}$/, at: 'Der', test: true },
  Larsa: { re: /^larsa\{ki\}$/, at: 'Larsa' },
  Irisagrig: { re: /^iri-sa12-rig(7|x\(\|PA\.MUNUS\.HUB2\.DU\|\))\{ki\}$/ },
  Garshana: { re: /^gar-sza-(an-)?na(-ka)?\{ki\}$/ },
  Apisal: { re: /^a-pi4-sal4?(-la)?\{ki\}$/ },
};
export const KEYS = Object.keys(TOWNS);
// "umma{ki}-ta" (from Umma) -> Umma. Endings are cut; anything joined in front makes it another name.
export const townOf = (word) => {
  const w = word.replace(/#/g, ''); // "lu2-lagasz{ki}" is a man called Lu-Lagash, so prefixes stay and don't match
  const cut = w.includes('{ki}') ? w.slice(0, w.indexOf('{ki}') + 4) : w.replace(/-(ta|sze3|ka|ke4|a)$/, '');
  for (const k of KEYS) if (TOWNS[k].re.test(cut)) return k;
  if (/^gar-sza-(an-)?na$/.test(cut)) return 'Garshana';
  return null;
};
// Find-spot labels in the catalogue -> town.
export const SPOT = { Umma: 'Umma', Nippur: 'Nippur', Ur: 'Ur', Girsu: 'Girsu', 'Puzriš-Dagan': 'PuzrishDagan', Irisagrig: 'Irisagrig', Garšana: 'Garshana', Adab: 'Adab', Uruk: 'Uruk', Isin: 'Isin', Ešnuna: 'Eshnunna' };
