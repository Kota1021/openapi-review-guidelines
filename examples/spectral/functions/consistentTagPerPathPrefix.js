/**
 * principles.md — Consistency:
 *   "Align operations that handle the same resource to the same tag."
 *
 * Groups operations by the first path segment and reports the ones whose tag differs from
 * the dominant tag of that group. Runs against the unresolved document.
 */
const METHODS = ['get', 'put', 'post', 'delete', 'patch', 'head', 'options', 'trace'];

export default function consistentTagPerPathPrefix(input) {
  const paths = input?.paths;
  if (!paths || typeof paths !== 'object') return [];

  const groups = new Map(); // prefix -> { counts: Map<tag, n>, operations: [...] }

  for (const [route, pathItem] of Object.entries(paths)) {
    const prefix = String(route).split('/').filter(Boolean)[0];
    if (!prefix || prefix.startsWith('{')) continue;
    for (const method of METHODS) {
      const operation = pathItem?.[method];
      if (!operation || typeof operation !== 'object') continue;
      const tags = Array.isArray(operation.tags) ? operation.tags.filter((t) => typeof t === 'string') : [];
      if (tags.length === 0) continue;
      if (!groups.has(prefix)) groups.set(prefix, { counts: new Map(), operations: [] });
      const group = groups.get(prefix);
      for (const tag of tags) group.counts.set(tag, (group.counts.get(tag) ?? 0) + 1);
      group.operations.push({ route, method, tags });
    }
  }

  const results = [];
  for (const [prefix, group] of groups) {
    if (group.counts.size < 2) continue;
    const [dominant] = [...group.counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    for (const operation of group.operations) {
      if (operation.tags.includes(dominant)) continue;
      results.push({
        message: `\`${operation.method.toUpperCase()} ${operation.route}\` is tagged \`${operation.tags.join(
          ', ',
        )}\` while the rest of \`/${prefix}\` is tagged \`${dominant}\` — operations on the same resource belong to the same tag`,
        path: ['paths', operation.route, operation.method, 'tags'],
      });
    }
  }
  return results;
}
