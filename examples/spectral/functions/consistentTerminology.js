/**
 * principles.md — Consistency / Intuitive Comprehensibility:
 *   "Converge fluctuations such as `point`/`points`, `iconImageId`/`iconId` onto a single
 *    canonical name."
 *   "Align the spelling of words that refer to the same concept (e.g. `withdrawConfirmation`
 *    in the path and `withdrawalConfirmation` in the schema)."
 *
 * Tokenizes every identifier in the document (schema names, property names, parameter names,
 * tag names, path segments) into words, then groups words that differ only by a derivational
 * or plural suffix and reports every site of a group that has more than one surface form.
 * Reporting *every* site is deliberate — principles.md's cross-cutting rule is that a single
 * naming comment should be propagated across the whole file.
 *
 * Purely singular/plural pairs are ignored when the plural side only ever appears as a path
 * segment, a tag, or an array property: that is the convention, not a fluctuation.
 */
const SUFFIXES = ['s', 'es', 'al', 'als', 'ing', 'ed', 'ment', 'ments', 'ion', 'tion', 'ation', 'ance', 'ence'];
const PLURAL_SUFFIXES = new Set(['s', 'es']);
const MIN_WORD_LENGTH = 3;
const METHODS = ['get', 'put', 'post', 'delete', 'patch', 'head', 'options', 'trace'];

const words = (identifier) =>
  String(identifier)
    .replace(/[_\-\s]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(' ')
    .filter((w) => w.length >= MIN_WORD_LENGTH && !/^\d+$/.test(w));

export default function consistentTerminology(input) {
  /** @type {Map<string, {form: string, path: (string|number)[], pluralOk: boolean}[]>} */
  const sites = new Map();
  const record = (identifier, path, pluralOk) => {
    for (const word of words(identifier)) {
      if (!sites.has(word)) sites.set(word, []);
      sites.get(word).push({ form: identifier, path, pluralOk });
    }
  };

  for (const [route, pathItem] of Object.entries(input?.paths ?? {})) {
    for (const segment of String(route).split('/').filter(Boolean)) {
      if (segment.startsWith('{')) continue;
      record(segment, ['paths', route], true);
    }
    for (const method of METHODS) {
      const operation = pathItem?.[method];
      if (!operation) continue;
      for (const tag of Array.isArray(operation.tags) ? operation.tags : []) {
        record(tag, ['paths', route, method, 'tags'], true);
      }
    }
  }
  for (const [i, tag] of (Array.isArray(input?.tags) ? input.tags : []).entries()) {
    if (tag?.name) record(tag.name, ['tags', i, 'name'], true);
  }
  for (const name of Object.keys(input?.components?.schemas ?? {})) {
    record(name, ['components', 'schemas', name], false);
  }

  const visit = (node, path, seen) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      node.forEach((item, i) => visit(item, [...path, i], seen));
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'example' || key === 'examples' || key === 'enum') continue;
      if (key === 'properties' && value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [name, schema] of Object.entries(value)) {
          record(name, [...path, 'properties', name], schema?.type === 'array');
          visit(schema, [...path, 'properties', name], seen);
        }
        continue;
      }
      if (key === 'parameters' && Array.isArray(value)) {
        value.forEach((parameter, i) => {
          if (parameter?.name) record(parameter.name, [...path, 'parameters', i, 'name'], true);
          visit(parameter, [...path, 'parameters', i], seen);
        });
        continue;
      }
      visit(value, [...path, key], seen);
    }
  };
  visit(input, [], new Set());

  // Union words that differ by a single suffix.
  const parent = new Map([...sites.keys()].map((w) => [w, w]));
  const find = (w) => (parent.get(w) === w ? w : (parent.set(w, find(parent.get(w))), parent.get(w)));
  const pluralOnly = new Map(); // word -> true while it is only ever a plural-of-a-shorter-word
  for (const long of sites.keys()) {
    for (const suffix of SUFFIXES) {
      if (!long.endsWith(suffix)) continue;
      const short = long.slice(0, -suffix.length);
      if (!sites.has(short) || short === long) continue;
      parent.set(find(long), find(short));
      pluralOnly.set(long, (pluralOnly.get(long) ?? true) && PLURAL_SUFFIXES.has(suffix));
    }
  }

  const groups = new Map();
  for (const word of sites.keys()) {
    const root = find(word);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(word);
  }

  const results = [];
  const reported = new Set();
  for (const members of groups.values()) {
    if (members.length < 2) continue;
    // Skip the legitimate singular/plural convention.
    const conventional = members.every((word) => {
      if (!pluralOnly.has(word)) return true; // the base form is never the fluctuation
      return pluralOnly.get(word) === true && sites.get(word).every((site) => site.pluralOk);
    });
    if (conventional) continue;
    const forms = [...new Set(members.flatMap((word) => sites.get(word).map((site) => site.form)))].sort();
    if (forms.length < 2) continue;
    for (const word of members) {
      for (const site of sites.get(word)) {
        const key = site.path.join('/');
        if (reported.has(key)) continue;
        reported.add(key);
        results.push({
          message: `Spelling fluctuation for one concept: ${forms
            .map((f) => `\`${f}\``)
            .join(' / ')} — converge on a single canonical name across the whole file`,
          path: site.path,
        });
      }
    }
  }
  return results;
}
