/**
 * principles.md — Nullability:
 *   "Make it possible to distinguish 'zero items' from 'missing'. Make the array in a read
 *    response required (not omittable), and return an empty array when there are no elements."
 *
 * Walks response schemas from every operation, following `$ref`s into `components/schemas`,
 * and reports array-typed properties that are absent from their object's `required` list.
 * Runs against the UNRESOLVED document so a finding lands on the schema's own source line
 * instead of on an inlined copy.
 *
 * Request bodies are deliberately out of scope: an omittable array in a write payload is a
 * legitimate "leave this field alone" signal.
 */
const METHODS = ['get', 'put', 'post', 'delete', 'patch', 'head', 'options', 'trace'];
const COMPOSITION_KEYWORDS = ['allOf', 'anyOf', 'oneOf'];
const REF_PREFIX = '#/components/schemas/';

export default function requiredArrayInResponse(input) {
  const schemas = input?.components?.schemas ?? {};
  const results = [];
  const reported = new Set();
  const followedRefs = new Set();

  const check = (node, path) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;

    if (typeof node.$ref === 'string') {
      if (!node.$ref.startsWith(REF_PREFIX)) return;
      const name = node.$ref.slice(REF_PREFIX.length);
      if (followedRefs.has(name) || !(name in schemas)) return;
      followedRefs.add(name);
      check(schemas[name], ['components', 'schemas', name]);
      return;
    }

    const properties = node.properties;
    if (properties && typeof properties === 'object') {
      // `required` may also be contributed by a sibling branch of an allOf.
      const required = new Set(Array.isArray(node.required) ? node.required : []);
      for (const keyword of COMPOSITION_KEYWORDS) {
        for (const branch of Array.isArray(node[keyword]) ? node[keyword] : []) {
          for (const name of Array.isArray(branch?.required) ? branch.required : []) required.add(name);
        }
      }
      for (const [name, property] of Object.entries(properties)) {
        const here = [...path, 'properties', name];
        if (property?.type === 'array' && !required.has(name)) {
          const key = here.join('/');
          if (!reported.has(key)) {
            reported.add(key);
            results.push({
              message: `\`${name}\` is an array in a response but is not \`required\` — make it required and return \`[]\` when empty, so "no elements" and "not retrieved" stay distinguishable`,
              path: here,
            });
          }
        }
        check(property, here);
      }
    }

    check(node.items, [...path, 'items']);
    check(node.additionalProperties, [...path, 'additionalProperties']);
    for (const keyword of COMPOSITION_KEYWORDS) {
      const branches = node[keyword];
      if (!Array.isArray(branches)) continue;
      branches.forEach((branch, i) => check(branch, [...path, keyword, i]));
    }
  };

  for (const [route, pathItem] of Object.entries(input?.paths ?? {})) {
    for (const method of METHODS) {
      const operation = pathItem?.[method];
      if (!operation || typeof operation !== 'object') continue;
      for (const [status, response] of Object.entries(operation.responses ?? {})) {
        for (const [mediaType, media] of Object.entries(response?.content ?? {})) {
          check(media?.schema, ['paths', route, method, 'responses', status, 'content', mediaType, 'schema']);
        }
      }
    }
  }

  return results;
}
