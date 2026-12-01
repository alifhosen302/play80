const assert = require('node:assert/strict');
const { selectDashboardCampaigns: select } = require('../assets/play80_campaign_selection');
const settings = { enabled: true, max_count: 2 };
const images = { a: 'a.webp', alias: 'a.webp', b: 'b.webp' };
const base = { active: true, priority: 10 };
const campaigns = [
  { ...base, image_key: 'a' }, { ...base, image_key: 'alias' },
  { ...base, image_key: 'b', priority: 2 }, { ...base, image_key: 'unknown' },
  { ...base, image_key: 'b', priority: 99, ends_at: '1970-01-01T00:00:00Z' },
];
const result = select(settings, campaigns, images, 0, () => 0.9);
assert.deepEqual(result.map(row => images[row.image_key]), ['a.webp', 'b.webp']);
assert.equal(select(settings, campaigns, images, 0, () => 0).length, 1);
assert.deepEqual(select({ ...settings, enabled: false }, campaigns, images), []);
assert.deepEqual(select(settings, [{ ...base, image_key: 'a', starts_at: 'invalid' }], images), []);
console.log('PASS campaign scheduling, priority, random count, disable and unique images');
