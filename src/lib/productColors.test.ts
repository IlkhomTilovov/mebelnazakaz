/// <reference types="node" />
import { describe, it as test } from 'node:test';
import { strict as assert } from 'node:assert';
import { parseColorVariants, colorLabel, colorGallery, colorHex } from './productColors';

const variants = [
  { id: 'oq', name_uz: 'Oq', name_ru: 'Белый', image: '/oq.webp' },
  { id: 'qora', name_uz: 'Qora', name_ru: '', image: '/qora.webp' },
];

describe('product color images', () => {
  test('a selected palette color saves without an image', () => {
    const saved = parseColorVariants(JSON.parse(JSON.stringify([{ id: 'green', name_uz: 'Yashil', name_ru: '', image: '', hex: '#12ab34' }])));
    assert.equal(saved.length, 1);
    assert.equal(colorHex(saved[0]), '#12ab34');
    assert.deepEqual(colorGallery(['/main.webp'], saved), ['/main.webp']);
  });
  test('an invalid palette value does not create an image-free variant', () => {
    assert.deepEqual(parseColorVariants([{ id: 'bad', name_uz: 'Rang', name_ru: '', image: '', hex: 'invalid' }]), []);
  });
  test('each color keeps its own image after saving and reading', () => {
    const saved = parseColorVariants(JSON.parse(JSON.stringify(variants)));
    assert.equal(saved.find(v => v.id === 'qora')?.image, '/qora.webp');
    assert.equal(saved.find(v => v.id === 'oq')?.image, '/oq.webp');
  });
  test('old products have no color images', () => {
    assert.deepEqual(parseColorVariants(undefined), []);
    assert.deepEqual(parseColorVariants([null, { id: 'bad' }]), []);
  });
  test('gallery includes each color image once', () => {
    assert.deepEqual(colorGallery(['/main.webp', '/oq.webp'], variants), ['/main.webp', '/oq.webp', '/qora.webp']);
  });
  test('cart color label follows the selected variant', () => {
    assert.equal(colorLabel(variants[1], 'uz'), 'Qora');
    assert.equal(colorLabel(variants[0], 'ru'), 'Белый');
  });
});