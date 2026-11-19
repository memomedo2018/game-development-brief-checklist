import assert from 'node:assert/strict';
import {reviewBindings,fixture} from './surface-binding.mjs';
let n=0;const check=(a,b)=>{assert.deepEqual(a,b);n++};
const r=reviewBindings(fixture);check(r.map(x=>x.status),['MISMATCH','REFERENCES_MATCH','MISMATCH','UNDECLARED']);
check(r.every(x=>x.visualAcceptance==='NOT_TESTED'),true);
check(r[0].changes[0],{key:'mesh',expected:'enclosure-m1',current:'enclosure-m2',status:'MISMATCH'});
check(r[1].changes.length,1);
const missing=structuredClone(fixture);delete missing.revisions.uv;check(reviewBindings(missing)[1].status,'MISSING');
const matched=structuredClone(fixture);matched.revisions.mesh='enclosure-m1';check(reviewBindings(matched)[0].status,'REFERENCES_MATCH');
check(fixture.revisions.mesh,'enclosure-m2');
check(reviewBindings({revisions:{},artifacts:[]}),[]);
check(reviewBindings({revisions:{mesh:'A'},artifacts:[{id:'a',dependsOn:{mesh:'a'}}]})[0].status,'MISMATCH');
check(reviewBindings({revisions:{mesh:'A'},artifacts:[{id:'<b>not markup</b>',dependsOn:{mesh:'A'}}]})[0].id,'<b>not markup</b>');
for(const x of [null,[],{revisions:[],artifacts:[]},{revisions:{x:''},artifacts:[]},{revisions:{},artifacts:[{id:'a',dependsOn:null}]},{revisions:{},artifacts:[{id:'a',dependsOn:{x:0}}]},{revisions:{},artifacts:[{id:'a',dependsOn:{}},{id:'a',dependsOn:{}}]}]){assert.throws(()=>reviewBindings(x));n++}
console.log(JSON.stringify({passed:n,scope:'Synthetic revision-reference behavior only; no Blender/Unity/asset acceptance test.'}));
