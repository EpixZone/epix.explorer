const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');
const { bech32, bech32m } = require('@scure/base');

const filename = resolve(__dirname, '../src/libs/xiteSearch.ts');
const compiled = ts.transpileModule(readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const api = {};
vm.runInNewContext(compiled.outputText, { exports: api, require }, { filename });

const legacy = 'epix1dashanwfts3qcflekhmkvcz66ss4kxz2tr2k6g';
const native = 'epix18c9p9yndy6yrnjweq98t7yv7629xvauesc08vg9uykh7eye4adzssg3m5n';

test('distinguishes shared legacy addresses, chain accounts and native Xites', () => {
  assert.equal(api.epixAddressKind(legacy), 'legacy');
  assert.equal(api.epixAddressKind(native), 'hybrid');
  assert.equal(api.epixAddressKind(bech32.encode('epix', bech32.toWords(new Uint8Array(32)))), 'account');
  for (const input of ['123', 'A'.repeat(64), 'epixvaloper1' + 'q'.repeat(38)]) {
    assert.equal(api.epixAddressKind(input), 'other');
  }
});

test('rejects malformed checksums, widths, mixed case and nonzero padding', () => {
  for (const input of [
    native.slice(0, -1) + 'q', legacy.slice(0, -1) + 'q', native.slice(0, -1),
    native.replace('ynd', 'Ynd'), legacy + '/path', 'epix1',
    bech32m.encode('epix', bech32m.toWords(new Uint8Array(20))),
    'epix18c9p9yndy6yrnjweq98t7yv7629xvauesc08vg9uykh7eye4adz3d79wfp',
  ]) assert.equal(api.epixAddressKind(input), 'invalid', input);
});
