import { test } from 'node:test';
import assert from 'node:assert/strict';
import { html } from './escapeHtml.js';

test('inserted text is escaped', () => {
  const name = '<img src=x onerror="steal()">';
  assert.equal(html`<b>${name}</b>`.__html, '<b>&lt;img src=x onerror=&quot;steal()&quot;&gt;</b>');
});

test('nested templates and lists are kept as HTML, and their values are escaped', () => {
  const items = ['Rice & beans', '<script>'].map((food) => html`<li>${food}</li>`);
  assert.equal(html`<ul>${items}</ul>`.__html, '<ul><li>Rice &amp; beans</li><li>&lt;script&gt;</li></ul>');
});

test('missing values print as nothing, and zero prints as 0', () => {
  assert.equal(html`${null}${undefined}${0}`.__html, '0');
});
