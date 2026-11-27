const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = require('node:path').resolve(__dirname, '..');
let source = fs.readFileSync(root + '/js/earth.js', 'utf8')
  .replace(/^import .*;$/gm, '').replace('export function latLonToVector3', 'function latLonToVector3')
  .replace(/if \(document\.readyState === 'loading'\) \{[\s\S]*$/, '');
class Vector3 {
  constructor(x=0,y=0,z=0) { Object.assign(this,{x,y,z}); }
  clone() { return new Vector3(this.x,this.y,this.z); }
  normalize() { const n=Math.hypot(this.x,this.y,this.z); this.x/=n;this.y/=n;this.z/=n;return this; }
  addScaledVector(v,n) { this.x+=v.x*n;this.y+=v.y*n;this.z+=v.z*n;return this; }
  copy(v) { Object.assign(this,v);return this; }
}
class Node { constructor() { this.position=new Vector3();this.quaternion={setFromUnitVectors(){}};this.userData={}; } add() {} }
class Geometry { setFromPoints(points) { this.points=points; return this; } }
class Material { clone(){return this;} }
class Mesh extends Node { constructor(geo,mat){super();this.geometry=geo;this.material=mat;} }
const THREE={Vector3, Group:Node, BufferGeometry:Geometry, MeshBasicMaterial:Material, SphereGeometry:Geometry, RingGeometry:Geometry, Mesh, Line:Mesh, DoubleSide:2};
function element() { return {setAttribute(){},append(){},appendChild(){},addEventListener(){},style:{}}; }
const document={createElement:element,createElementNS:element};
const ctx=vm.createContext({THREE,document,console});
vm.runInContext(source + '\nthis.contract={VetaEarthEngine,MAPPED_HARNESSES};',ctx);
const {VetaEarthEngine,MAPPED_HARNESSES}=ctx.contract;
const engine=Object.create(VetaEarthEngine.prototype);
Object.assign(engine,{earthGroup:new Node(),markersLayerEl:element(),markerNodes:new Map(),markerButtons:new Map(),fallbackPinsEl:element(),fallbackPins:new Map()});
engine.buildGlobeMarkers();
for (const h of MAPPED_HARNESSES) {
  const p=engine.markerNodes.get(h.id).tipLocal;
  const lat=Math.asin(p.y/Math.hypot(p.x,p.y,p.z))*180/Math.PI;
  const lon=Math.atan2(-p.z,p.x)*180/Math.PI;
  assert.ok(Math.abs(lat-h.lat)<1e-8 && Math.abs(lon-h.lon)<1e-8, `${h.id} rendered marker differs from its anchor: ${lat}, ${lon} vs ${h.lat}, ${h.lon}`);
}
assert.ok(!engine.markerNodes.has('ollama'), 'local/private ollama marker must remain unmapped');
const shell=fs.readFileSync(root + '/js/shell.js','utf8');
const manifest=vm.runInNewContext(shell.match(/const HARNESS_PROVENANCE = \[[\s\S]*?\n\];/)[0]+'\nHARNESS_PROVENANCE');
assert.equal(manifest.length, 10, 'HARNESS_PROVENANCE must define the 10 harnesses');
for(const h of MAPPED_HARNESSES) {
 const s=manifest.find(x=>x.id===h.id || x.earthAnchorId===h.id);
 assert.ok(s, `${h.id} must resolve to a harness in HARNESS_PROVENANCE`);
 assert.equal(s.lat,h.lat); assert.equal(s.lon,h.lon);
 assert.match(s.coords,/illustrative/i,`${h.id} must disclose anchor precision`);
}
const unmapped=manifest.filter(x=>!x.mapped);
assert.deepEqual(Array.from(unmapped.map(x=>x.id)), ['cursor', 'antigravity', 'opencode', 'hermes'], 'unknown or private locations remain unmapped');
for(const h of unmapped) {
 assert.equal(h.lat,null); assert.equal(h.lon,null); assert.equal(h.mapped,false);
 assert.ok(!engine.markerNodes.has(h.id), `${h.id} must not exist in engine.markerNodes`);
}
console.log('PASS rendered globe marker positions match displayed illustrative anchors; unknown locations remain unmapped');
