import { toCsv } from './csv.js';

describe('toCsv', () => {
  it('échappe les guillemets et neutralise les formules', () => {
    const csv = toCsv(['a', 'b'], [['=1+1', 'dit "bonjour"'], [null, '@x']]);
    const lines = csv.replace('﻿', '').split('\r\n');
    expect(lines[0]).toBe('"a";"b"');
    expect(lines[1]).toBe(`"'=1+1";"dit ""bonjour"""`);
    expect(lines[2]).toBe(`"";"'@x"`);
  });
});
