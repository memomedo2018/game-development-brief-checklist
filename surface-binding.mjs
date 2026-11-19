// An explicit revision-reference checker, not an image/mesh validator.
export function reviewBindings(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Expected an object.');
  const {revisions, artifacts} = input;
  if (!revisions || typeof revisions !== 'object' || Array.isArray(revisions)) throw Error('Expected revisions object.');
  for (const [key,value] of Object.entries(revisions)) if (!key.trim() || typeof value !== 'string' || !value.trim()) throw Error('Revision names and values must be non-empty strings.');
  if (!Array.isArray(artifacts)) throw Error('Expected artifacts array.');
  const ids = new Set();
  return artifacts.map(a => {
    if (!a || typeof a.id !== 'string' || !a.id.trim() || ids.has(a.id)) throw Error('Artifact IDs must be unique non-empty strings.');
    ids.add(a.id);
    if (!a.dependsOn || typeof a.dependsOn !== 'object' || Array.isArray(a.dependsOn)) throw Error('Each artifact needs a dependsOn object.');
    const entries = Object.entries(a.dependsOn);
    const changes = entries.map(([key,expected]) => {
      if (!key.trim() || typeof expected !== 'string' || !expected.trim()) throw Error('Dependency references must be non-empty strings.');
      const present = Object.hasOwn(revisions,key);
      return {key, expected, current:present?revisions[key]:null, status:!present?'MISSING':revisions[key]===expected?'MATCH':'MISMATCH'};
    });
    return {id:a.id, status:!entries.length?'UNDECLARED':changes.some(x=>x.status==='MISSING')?'MISSING':changes.some(x=>x.status==='MISMATCH')?'MISMATCH':'REFERENCES_MATCH', changes, visualAcceptance:'NOT_TESTED'};
  });
}
export const fixture = {
  revisions:{mesh:'enclosure-m2',uv:'enclosure-u1'},
  artifacts:[
    {id:'normal-map',dependsOn:{mesh:'enclosure-m1',uv:'enclosure-u1'}},
    {id:'paint-mask',dependsOn:{uv:'enclosure-u1'}},
    {id:'material-preview',dependsOn:{mesh:'enclosure-m2',uv:'enclosure-u2'}},
    {id:'unrecorded-export',dependsOn:{}}
  ]
};
