import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'acorn';

const forbidden = /income|needs|wants|savings|debt|fund|invest|amount|value/i;
const walk = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach(child => walk(child, visit));
    else if (value && typeof value === 'object') walk(value, visit);
  }
};
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(`${dir}/${entry.name}`) : entry.name.endsWith('.js') ? [`${dir}/${entry.name}`] : []);
export const auditAnalytics = source => {
  const failures = [];
  walk(parse(source, { ecmaVersion: 'latest', sourceType: 'module' }), node => {
    if (node.type !== 'CallExpression' || node.callee.name !== 'trackEvent') return;
    const params = node.arguments[1]; if (!params) return;
    if (params.type !== 'ObjectExpression') { failures.push('Parameters must be inspectable object literals'); return; }
    walk(params, prop => {
      if (prop.type === 'SpreadElement') failures.push('Parameter spreads are not allowed');
      if (prop.type !== 'Property') return;
      const name = prop.key.name ?? prop.key.value;
      if (prop.computed || forbidden.test(String(name))) failures.push(String(name));
    });
  });
  return failures;
};
test('every trackEvent call site in src has no financial parameter names', () => {
  for (const file of files(new URL('.',import.meta.url).pathname)) {
    assert.deepEqual(auditAnalytics(readFileSync(file,'utf8')), [], file);
  }
});
test('analytics guard catches financial keys, aliases via spreads, and dynamic params', () => {
  for (const name of ['income','needs','wants','savings','debtTotal','fund','invested','amount','value']) assert.equal(auditAnalytics(`trackEvent('event', { ${name}: 1 })`).length,1);
  assert.ok(auditAnalytics("trackEvent('event', params)").length);
  assert.ok(auditAnalytics("trackEvent('event', { ...params })").length);
});
test('share and rating events send only a stage key, a share method or a 1 to 5 rating', () => {
  const allowed = { share_open: ['stage_key'], share_complete: ['method'], share_arrival: ['stage_key'], report_rating: ['rating'] };
  const seen = {};
  for (const file of files(new URL('.', import.meta.url).pathname)) {
    walk(parse(readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }), node => {
      if (node.type !== 'CallExpression' || node.callee.name !== 'trackEvent' || !(node.arguments[0]?.value in allowed)) return;
      const name = node.arguments[0].value;
      const keys = node.arguments[1].properties.map(p => p.key.name ?? p.key.value);
      assert.deepEqual(keys, allowed[name], `${file}: ${name}`);
      seen[name] = (seen[name] || 0) + 1;
    });
  }
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(allowed).sort(), 'every new event is present and audited');
});
