import test from 'node:test'; import assert from 'node:assert';
import { points, overs, rate } from './rules.js';
test('scoring', () => { assert.equal(points('0-5',5),10); assert.equal(points('0-5',6),3); assert.equal(points('0-5',11),0); });
test('overs and rate', () => { assert.equal(overs(13),'2.1'); assert.equal(rate(12,12),6); });
