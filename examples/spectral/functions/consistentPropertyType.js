/**
 * principles.md — Consistency:
 *   "Align the representation method (type, encoding, format) of the same concept as well."
 *   "Standardize IDs of the same value system to a consistent type and representation."
 *
 * Flags a property name that is declared with more than one type/format in the document.
 * Runs against the UNRESOLVED document (`resolved: false`) so each finding points at a real
 * source location rather than at an inlined copy of a `$ref`.
 *
 * Known false positives: deliberately generic names (`type`, `value`, `data`) that mean
 * different things per schema. That is why the rule ships as `warn` — add such names to
 * `functionOptions.ignore` if they are noise in your spec.
 */
const NEVER_WALK = new Set(['example', 'examples', 'enum']);

function signatureOf(schema) {
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) return null;
  if (schema.$ref) return null; // unresolved on purpose — nothing to compare
  if (schema.type === undefined) return null; // allOf/oneOf-only schemas carry no own type
  const types = (Array.isArray(schema.type) ? schema.type : [schema.type])
    .filter((t) => t !== 'null')
    .sort();
  if (types.length === 0) return null;
  return schema.format ? `${types.join('|')}/${schema.format}` : types.join('|');
}

export default function consistentPropertyType(input, options) {
  const ignore = new Set(options?.ignore ?? []);
  const byName = new Map(); // propertyName -> Map<signature, path[][]>

  const visit = (node, path, seen) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      node.forEach((item, i) => visit(item, [...path, i], seen));
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (NEVER_WALK.has(key)) continue;
      if (key === 'properties' && value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [name, schema] of Object.entries(value)) {
          const here = [...path, 'properties', name];
          const signature = ignore.has(name) ? null : signatureOf(schema);
          if (signature !== null) {
            if (!byName.has(name)) byName.set(name, new Map());
            const bySignature = byName.get(name);
            if (!bySignature.has(signature)) bySignature.set(signature, []);
            bySignature.get(signature).push(here);
          }
          visit(schema, here, seen);
        }
        continue;
      }
      visit(value, [...path, key], seen);
    }
  };

  visit(input, [], new Set());

  const results = [];
  for (const [name, bySignature] of byName) {
    if (bySignature.size < 2) continue;
    const signatures = [...bySignature.keys()].sort();
    for (const [signature, paths] of bySignature) {
      for (const path of paths) {
        results.push({
          message: `\`${name}\` is declared as ${signature} here, but also as ${signatures
            .filter((s) => s !== signature)
            .join(', ')} elsewhere — align the representation of the same concept`,
          path,
        });
      }
    }
  }
  return results;
}
