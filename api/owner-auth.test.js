import assert from 'node:assert/strict';
import test from 'node:test';
import { isOwnerEmailAllowed } from './owner-auth.js';

test('allows an email listed in the owner allowlist regardless of case', () => {
  assert.equal(isOwnerEmailAllowed('Owner@Example.com', 'owner@example.com,other@example.com'), true);
});

test('denies access when the owner allowlist is empty', () => {
  assert.equal(isOwnerEmailAllowed('owner@example.com', ''), false);
});

test('denies an email missing from the owner allowlist', () => {
  assert.equal(isOwnerEmailAllowed('other@example.com', 'owner@example.com'), false);
});
