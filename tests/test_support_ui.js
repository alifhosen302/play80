const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('assets/play80_online.js','utf8');
const styles = fs.readFileSync('assets/play80_support_bubbles_styles.js','utf8');
const allowlist = fs.readFileSync('android/remote_modules.txt','utf8').split(/\r?\n/);
for (const token of [
  'p8SupportScreenshot','p8SupportImagePreview','ছবি সরান',
  'PIN, OTP বা পাসওয়ার্ড দেখা যায় এমন স্ক্রিনশট পাঠাবেন না।',
  'ছবি আপলোড হচ্ছে…','ছবি সফলভাবে পাঠানো হয়েছে।',
  'p8SupportListRefresh','p8MyMessagesRefresh','p8OwnerInboxRefresh',
  'চ্যাট খুলুন ›','ডিপোজিট','উইথড্রয়াল','অন্যান্য','অপশন বদলান'
]) assert.ok(source.includes(token), 'Missing support UI requirement: '+token);
for (const token of ['p8-support-image-button','p8-support-image-preview','p8-support-refresh','p8-thread-card-meta'])
  assert.ok(styles.includes(token), 'Missing support style: '+token);
assert.ok(allowlist.includes('play80_support_bubbles_styles.js'), 'Android remote update must use the existing compatible support module');
assert.ok(!allowlist.includes('play80_online.js'), 'Do not require a new APK allowlist for the support release');
console.log('PLAY80 support chat UI source checks passed');
