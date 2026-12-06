// No external dependencies. Runs actual project JS in isolated browser-like contexts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const url = 'https://example.test/RouteCheck/';
let count = 0;
function pass(name) { console.log('PASS ' + name); count++; }
function makeContext(href = url, storage = new Map()) {
  const nodes = new Map();
  const fake = () => ({ classList: { toggle() {} }, hidden: false, textContent: '', innerHTML: '', replaceChildren() {}, getContext: () => ({fillRect(){}}), replaceWith(){} });
  const loc = new URL(href);
  const sandbox = { console, crypto: webcrypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob, URL,
    location: loc, navigator: {}, history: {replaceState() {}},
    localStorage: {getItem: k=>storage.get(k)??null, setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    document: {body:fake(), getElementById(id) { if(id==='qrcanvas')return null; if(!nodes.has(id))nodes.set(id,fake());return nodes.get(id);},addEventListener(){},createTextNode: x=>x},
    window:{addEventListener(){}}, requestAnimationFrame(){}, setTimeout, clearTimeout };
  const ctx=vm.createContext(sandbox);
  for(const f of scripts) vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
  return {run: s=>vm.runInContext(s,ctx), ctx, storage};
}
(async()=>{
  const t = makeContext(); const run=t.run;
  assert.equal(run('page'),'home');pass('all scripts load in index order');
  const grade=(p,v,k='from')=>run(`evaluate({${k}:${JSON.stringify(p)},over:{}},{${k}:${JSON.stringify(v)}},'${k}').score`);
  for(const v of ['02168933','02178934','02148931','02138930','02158932'])assert.equal(grade('02158932',v),1);
  pass('coordinate ±2 independently in both axes');
  for(const v of ['02298900','02298899'])assert.equal(grade('02318901',v),1);pass('coordinate boundary and leading zeros');
  for(const v of ['02188932','02158935','0215 8932','2158932'])assert.equal(grade('02158932',v),0);pass('coordinate out of tolerance and invalid format');
  for(const v of ['339','340','341','342','343'])assert.equal(grade('341',v,'angle'),1);assert.equal(grade('341','344','angle'),0);pass('angle ±2°');
  assert.equal(grade('359','1','angle'),1);assert.equal(grade('1','359','angle'),1);assert.equal(grade('359','2','angle'),0);pass('angle wraps around 360°');
  assert.equal(run('distTol(cfg)'),25); assert.equal(run('distTol({...cfg,scale:50000})'),50);assert.equal(run('distTol({...cfg,dmode:"meters",meters:7})'),7);pass('map scale and direct distance tolerance');
  assert.equal(grade('100','125','distance'),1);assert.equal(grade('100','126','distance'),0);assert.equal(grade('100','0x64','distance'),0);pass('distance tolerance and numeric format');
  assert.equal(run("evaluate({from:'02158932',over:{x:1}},{from:'02178932'},'from').score"),0);pass('per-leg override');
  run('given.from=true'); assert.equal(grade('02158932','02158932'),null);run('given.from=false');pass('given fields excluded from scoring');
  await run('publish(true)');const taskLink=run('assignmentLink');const task=JSON.parse(run('JSON.stringify(publicTask)'));assert.ok(task.values.every(v=>Object.keys(v).length===0));assert.ok(!taskLink.includes('02158932'));pass('public QR payload has no hidden reference answers');
  const student=makeContext(taskLink);const s=student.run;assert.equal(s('standalone'),true);assert.equal(s('subview'),'tutorial');pass('standalone opens tutorial');
  s('tutorialNext(); tutorialCoord="12345678"; tutorialNext()');assert.equal(s('tutorialStep'),1);s('tutorialCoord="00426198";tutorialNext();tutorialAngle="126";tutorialDistance="350";tutorialNext();tutorialChoice="qr";tutorialNext();tutorialNext()');assert.equal(s('tutorialDone'),false);s('tutorialAgree=true;tutorialNext()');assert.equal(s('tutorialDone'),true);pass('tutorial rejects invalid answers and requires confirmation');
  s('name="Testa skolēns";studentGroup="TEST";answers[0].from="02178934";step=1');await s('violation("Testa ielīmēšanas mēģinājums")');assert.ok(s('lockedUntil>Date.now()'));assert.equal(s('violationCount'),1);const incidentLink=s('incidentLink');assert.ok(incidentLink.includes('#submit='));pass('first incident immediately locks and encrypts report');
  const reopened=makeContext(taskLink,student.storage);const r=reopened.run;assert.ok(r('lockedUntil>Date.now()'));assert.equal(r('answers[0].from'),'02178934');pass('lock and answers restored after reload');
  t.ctx.packet=incidentLink; await run('importSubmission(packet)');assert.equal(run('incidents.length'),1);assert.equal(run('selectedIncident.type'),'Testa ielīmēšanas mēģinājums');await run('makeUnlock()');const token=run('unlockToken');pass('instructor decrypts incident and signs QR permission');
  reopened.ctx.token=token;await assert.rejects(r("verifyUnlock(token.slice(0,-5)+'XXXXX')"));assert.ok(r('lockedUntil>Date.now()'));pass('tampered permission rejected');
  await r('verifyUnlock(token)');assert.equal(r('lockedUntil'),0);assert.equal(r('answers[0].from'),'02178934');await assert.rejects(r('verifyUnlock(token)'));pass('correct permission resumes answers; replay rejected');
  r("answers=empty();for (let a of answers) Object.assign(a,{from:'02158932',to:'02318901',angle:'341',distance:'100',mark:'RC1'});subview='preview'"); await r('submit()');t.ctx.packet=r('packetLink'); await run('importSubmission(packet)');assert.equal(run('subs.at(-1).name'),'Testa skolēns');await assert.rejects(run('importSubmission(packet)'));pass('encrypted submission imports and duplicate is rejected');
  for(const data of [taskLink,incidentLink,run("link('unlock',unlockToken)"),r('packetLink')]){t.ctx.qrData=data;assert.ok(run('(()=>{let q=new QRlib.QRCode(-1,QRlib.L);q.addData(qrData);q.make();return q.getModuleCount()})()')>0)}pass('actual QR matrix generation for all four packet types');
  const invalid=makeContext(url+'#task=invalid');assert.equal(invalid.run('standalone'),true);assert.equal(invalid.run('page'),'unlockError');pass('malformed public link fails closed');
  console.log(`\n${count} checks passed. DOM is simulated; physical cameras and real browser rendering are not tested.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
