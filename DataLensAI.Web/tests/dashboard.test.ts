import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { test } from 'node:test';
import { dashboardFeatures } from '../src/features/dashboard/dashboard-content.ts';

// Verify dashboard destinations against the real file-based route structure in App.tsx.
// A renamed/deleted analysis page must not silently leave a broken home-page link.
for (const feature of dashboardFeatures) test(`dashboard destination exists: ${feature.to}`, async () => {
    assert.match(feature.to, /^\/(datasets|analyses)\/[a-z]+$/);
    await access(new URL(`../src/pages/(main)${feature.to}/page.tsx`, import.meta.url));
});

test('all five existing features have distinct internal dashboard destinations and accessible link names', () => {
    assert.equal(dashboardFeatures.length, 5);
    assert.equal(new Set(dashboardFeatures.map(feature => feature.to)).size, 5);
    assert.equal(new Set(dashboardFeatures.map(feature => feature.linkLabel)).size, 5);
    for (const feature of dashboardFeatures) {
        assert.ok(feature.title.trim() && feature.description.trim() && feature.linkLabel.trim());
        assert.match(feature.icon, /^pi pi-[a-z-]+$/);
    }
});
