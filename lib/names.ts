/** Two-letter initials: first name + father's name, e.g. "ASMIZA BINTI MOHD" -> "AM", "NUR NABIHAH BINTI ROSLI" -> "NR". */
export function initials(name: string) {
  const words = name.toUpperCase().replace(/[^A-Z@/ ]/g, ' ').split(/\s+/).filter((w) => w && w !== '@');
  const bin = words.findIndex((w) => w === 'BIN' || w === 'BINTI' || w === 'BT' || w === 'A/L' || w === 'A/P');
  const second = bin > 0 ? words[bin + 1] : words[1];
  return ((words[0]?.[0] ?? '') + (second?.[0] ?? '')).slice(0, 2) || '?';
}

/** A friendly first name for greetings: "NUR NABIHAH BINTI ROSLI" -> "Nur Nabihah". */
export function shortName(name: string) {
  const words = name.split(/\s+/);
  const stop = words.findIndex((w) => /^(BIN|BINTI|BT|A\/L|A\/P|@)$/i.test(w));
  const first = (stop > 0 ? words.slice(0, stop) : words.slice(0, 2)).slice(0, 2);
  return first.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}
