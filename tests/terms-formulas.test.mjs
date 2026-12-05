import test from 'node:test';
import assert from 'node:assert/strict';
import { findTerms, entryFor } from '../docs/lib/terms.js';
import { glossary } from '../docs/lib/glossary.js';
import { groups } from '../docs/chapters/formulas.js';

const keys = (text, seen) => findTerms(text, seen).map((h) => text.slice(h.start, h.end));

test('terms match whole words only and only their first occurrence', () => {
  assert.deepEqual(keys('ADC 給出 raw，再看 ADC 與 raw'), ['ADC', 'raw']);
  assert.deepEqual(keys('Vrms 與 Irms 不是 RMS 名詞本身'), ['RMS']);
  assert.deepEqual(keys('rawV 與 gain=1'), ['gain']);
  assert.deepEqual(keys('adc 小寫不算縮寫'), []);
  assert.deepEqual(keys('Generation 和 snapshot 同一條目'), ['Generation'], 'one entry per key');
  assert.deepEqual(keys('先跑 host tests 再說'), ['host tests'], 'longest alias wins');
});

test('the seen set carries across text nodes of one page', () => {
  const seen = new Set();
  assert.deepEqual(keys('第一段提到 DMA', seen), ['DMA']);
  assert.deepEqual(keys('第二段又提到 DMA 和 SPI', seen), ['SPI']);
});

test('every term points at an existing glossary entry', () => {
  const sample = 'ADC raw gain shunt DMA SPI frame CPU1 ISR foreground RMS PF DDS generation Fs topology getter unqualified oracle SHA NVM';
  const hits = findTerms(sample);
  assert.equal(hits.length, 19); // ISR 與 foreground 同屬一個條目
  for (const h of hits) assert.ok(entryFor(h.key), h.key);
  assert.equal(glossary.length, 22);
});

test('formula page worked examples match hand calculations', () => {
  const ex = Object.fromEntries(groups.flatMap((g) => g.cards).map(([name, , , example]) => [name, example]));
  const expect = {
    '取樣間隔': '10 µs',
    '一窗時間': '20.48 ms',
    '環形暫存區安全間隔': '2.48 ms',
    '合併多窗 RMS': '3.61 V',
    '有功功率 P': '2 W',
    '功率因數 PF': '−0.5',
    '峰值因數 CF': '1.414',
    '理想正弦': 'P = 50 W',
    '非有功幅值 Q': '86.6',
    '三點分段校正': '51 V；−4000 → −40 V',
    '分段斜率': 'k− = 0.0100、k+ = 0.0102',
    '中心差分': '1000 V/s',
    '負載電流': '0.111 − 0.010 − 0.001 = 0.100 A',
  };
  for (const [name, text] of Object.entries(expect)) assert.ok(ex[name]?.includes(text), `${name}: ${ex[name]}`);
});
