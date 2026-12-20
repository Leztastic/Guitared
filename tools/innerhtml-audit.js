#!/usr/bin/env node
/* Lists every place index.html builds HTML out of a string with an un-escaped dynamic part.
   Needs acorn:  npm i acorn   (run once, anywhere; NODE_PATH=/path/to/node_modules if not local)
   Usage: node tools/innerhtml-audit.js [--json] [--all]
   It flags (a) assignments to innerHTML/outerHTML and insertAdjacentHTML, and (b) any '+' / template chain whose literal parts
   contain HTML tags (render helpers that return HTML). A leaf counts as SAFE when wrapped in esc(), a numeric coercion
   (+x, Math.*, Number, parseInt, cl, toFixed...), or a boolean/typeof test. Everything else is a LEAF to review by hand. */
const fs = require('fs'), path = require('path');
let acorn; try { acorn = require('acorn'); } catch (e) { console.error('acorn not found. Run: npm i acorn'); process.exit(2); }
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const src = scripts.sort((a, b) => b.length - a.length)[0];
const lineOffset = html.slice(0, html.indexOf(src)).split('\n').length - 1;
const ast = acorn.parse(src, { ecmaVersion: 2022, locations: true, allowReturnOutsideFunction: true });
const SAFE_FN = new Set(['esc', 'cl', 'Number', 'parseInt', 'parseFloat', 'Boolean']);
const SAFE_METHOD = new Set(['toFixed', 'toLocaleString', 'toPrecision']);
const txt = n => src.slice(n.start, n.end).replace(/\s+/g, ' ').slice(0, 90);
const lit = [];                                  // literal text pieces of the chain being analysed
function leaves(n, out) {
  switch (n.type) {
    case 'Literal': if (typeof n.value === 'string') lit.push(n.value); return;
    case 'TemplateLiteral': n.quasis.forEach(q => lit.push(q.value.cooked || '')); n.expressions.forEach(e => leaves(e, out)); return;
    case 'BinaryExpression': if (n.operator === '+') { leaves(n.left, out); leaves(n.right, out); return; } return; /* arithmetic etc: numeric */
    case 'UnaryExpression': return;              /* +x -x !x typeof */
    case 'ConditionalExpression': leaves(n.consequent, out); leaves(n.alternate, out); return;
    case 'LogicalExpression': leaves(n.left, out); leaves(n.right, out); return;
    case 'ParenthesizedExpression': leaves(n.expression, out); return;
    case 'CallExpression': {
      const c = n.callee;
      if (c.type === 'Identifier' && SAFE_FN.has(c.name)) return;
      if (c.type === 'MemberExpression' && c.object.type === 'Identifier' && c.object.name === 'Math') return;
      if (c.type === 'MemberExpression' && c.property && SAFE_METHOD.has(c.property.name)) return;
      if (c.type === 'MemberExpression' && c.property && c.property.name === 'join') return;   /* mapped chain is analysed on its own */
      out.push(n); return; }
    default: out.push(n);
  }
}
function walk(n, parent, fn) {
  if (!n || typeof n.type !== 'string') return;
  fn(n, parent);
  for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, n, fn)); else if (v && typeof v.type === 'string') walk(v, n, fn); }
}
const sites = [], chains = [];
walk(ast, null, (n, parent) => {
  if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.property &&
      (n.left.property.name === 'innerHTML' || n.left.property.name === 'outerHTML')) sites.push({ node: n, rhs: n.right, kind: n.left.property.name + n.operator });
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property && n.callee.property.name === 'insertAdjacentHTML' && n.arguments[1]) sites.push({ node: n, rhs: n.arguments[1], kind: 'insertAdjacentHTML' });
  const top = (n.type === 'BinaryExpression' && n.operator === '+' && !(parent && parent.type === 'BinaryExpression' && parent.operator === '+')) || n.type === 'TemplateLiteral';
  if (top) chains.push(n);
});
function analyse(node) { lit.length = 0; const out = []; leaves(node, out); return { htmlish: lit.some(s => /<\/?[a-zA-Z]/.test(s)), leaves: out }; }
const rows = [], seen = new Set();
for (const s of sites) { const a = analyse(s.rhs); const key = s.node.start; seen.add(s.rhs.start); rows.push({ line: s.node.loc.start.line + lineOffset, kind: s.kind, leaves: a.leaves.map(txt), htmlish: a.htmlish }); }
for (const c of chains) { if (seen.has(c.start)) continue; const a = analyse(c); if (a.htmlish && a.leaves.length) rows.push({ line: c.loc.start.line + lineOffset, kind: 'html-chain', leaves: a.leaves.map(txt), htmlish: true }); }
rows.sort((a, b) => a.line - b.line);
const flagged = rows.filter(r => r.leaves.length);
if (process.argv.includes('--json')) { console.log(JSON.stringify(flagged, null, 1)); process.exit(0); }
console.log('sinks found: %d innerHTML/outerHTML/insertAdjacentHTML; html chains with unreviewed leaves: %d; flagged rows: %d', sites.length, flagged.filter(r => r.kind === 'html-chain').length, flagged.length);
for (const r of (process.argv.includes('--all') ? rows : flagged)) console.log('L%d [%s] %s', r.line, r.kind, r.leaves.map(l => '\n      · ' + l).join(''));
