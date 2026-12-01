function installPlay80Campaigns(db, user) {
  const fallback = 'play80_brand_premium.webp';
  const dialog = document.createElement('dialog');
  dialog.id = 'p8CampaignDialog';
  dialog.className = 'play80-campaign-dialog';
  dialog.innerHTML = '<button type="button" aria-label="বন্ধ করুন">×</button><div></div>';
  document.body.append(dialog);
  const panel = dialog.lastElementChild;
  let revision = 0;
  let shownForVisit = false;
  let lastImageKey;
  let currentScreen = document.body.dataset.play80Screen;
  const close = () => { revision++; dialog.close(); };
  dialog.firstElementChild.onclick = close;
  function show(title) {
    dialog.setAttribute('aria-label', title);
    if (!dialog.open) dialog.showModal();
  }
  function image(source, name) {
    const img = document.createElement('img');
    img.alt = name;
    img.onerror = () => { img.onerror = null; img.src = fallback; };
    img.src = /^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(source || '') ? source : fallback;
    return img;
  }
  function playerAtHome() {
    const account = user();
    return account && (account.app_metadata?.role || 'player') === 'player'
      && document.body.dataset.play80Screen === 'home' && !document.hidden ? account : null;
  }
  async function dashboard() {
    const account = playerAtHome();
    if (!account || shownForVisit || dialog.open) return;
    const current = ++revision;
    try {
      const [settings] = await db('play80_popup_settings?select=enabled,max_count');
      if (!settings?.enabled) return;
      const rows = await db('play80_campaigns?select=id,name,image_key,active,priority,starts_at,ends_at&active=eq.true');
      const images = Object.fromEntries(rows.map(row => [row.image_key, row.image_key]));
      const historyKey = 'play80.lastCampaign.' + account.id;
      let previous = lastImageKey;
      try { previous = localStorage.getItem(historyKey) || previous; } catch {}
      const different = rows.filter(row => row.image_key !== previous);
      const onePoster = {...settings, max_count: 1};
      const campaigns = selectDashboardCampaigns(onePoster, different, images);
      if (!campaigns.length) campaigns.push(...selectDashboardCampaigns(onePoster, rows, images));
      const artwork = await Promise.all(campaigns.map(async ({id}) => {
        try { return (await db('play80_campaigns?select=artwork&id=eq.' + encodeURIComponent(id)))[0]?.artwork; }
        catch { return null; }
      }));
      if (!campaigns.length || current !== revision || playerAtHome()?.id !== account.id || document.querySelector('dialog[open]')) return;
      shownForVisit = true;
      const campaign = campaigns[0];
      lastImageKey = campaign.image_key;
      try { localStorage.setItem(historyKey, lastImageKey); } catch {}
      panel.replaceChildren(image(artwork[0], campaign.name));
      show('PLAY80 প্রচার');
    } catch { /* The catalog remains available when campaigns cannot load. */ }
  }
  document.addEventListener('play80:screen-changed', () => {
    const next = document.body.dataset.play80Screen;
    if (next !== currentScreen) {
      currentScreen = next;
      shownForVisit = false;
      close();
    }
    void dashboard();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      revision++;
      if (currentScreen === 'home' && dialog.open) close();
      shownForVisit = false;
      return;
    }
    void dashboard();
  });
  window.addEventListener('online', dashboard);
  document.addEventListener('play80:before-back', event => {
    if (dialog.open) { event.preventDefault(); close(); }
  });
  async function manage() {
    if (user()?.app_metadata?.role !== 'owner') return;
    const current = ++revision;
    const [rows, [settings]] = await Promise.all([
      db('play80_campaigns?select=id,name,image_key,active,priority,starts_at,ends_at&order=name'),
      db('play80_popup_settings?select=enabled,max_count'),
    ]);
    if (current !== revision || user()?.app_metadata?.role !== 'owner') return;
    panel.innerHTML = `<h2>প্রচার পরিচালনা</h2>
      <form><label><input type="checkbox" name="enabled"> পপআপ চালু</label>
      <button>পপআপ সেটিংস সেভ</button></form>
      <form><label>ক্যাম্পেইন <select name="campaign"><option value="">নতুন ক্যাম্পেইন</option></select></label>
      <label>নাম <input name="title" maxlength="90" required></label>
      <label>অনুমোদিত পোস্টার <input name="poster" type="file" accept="image/png,image/jpeg,image/webp"></label>
      <label><input type="checkbox" name="active"> সক্রিয়</label>
      <label>অগ্রাধিকার <input name="priority" type="number" min="0" max="100" required></label>
      <label>শুরু <input name="start" type="datetime-local"></label>
      <label>শেষ <input name="end" type="datetime-local"></label>
      <button>ক্যাম্পেইন সেভ</button><div data-preview></div></form><p role="status"></p>`;
    const [settingsForm, campaignForm] = panel.querySelectorAll('form');
    const config = settingsForm.elements, fields = campaignForm.elements;
    const status = panel.querySelector('[role=status]');
    config.enabled.checked = settings.enabled;
    for (const row of rows) fields.campaign.add(new Option(row.name, row.id));
    function handle(form, action) {
      form.onsubmit = async event => {
        event.preventDefault();
        const submit = form.querySelector('button');
        if (submit.disabled) return;
        submit.disabled = true;
        try { await action(); status.textContent = 'সেভ হয়েছে।'; }
        catch (error) { status.textContent = error.message; }
        finally { submit.disabled = false; }
      };
    }
    handle(settingsForm, () => db('play80_popup_settings?singleton=eq.true', 'PATCH',
      {enabled: config.enabled.checked, max_count: 1}));
    const preview = panel.querySelector('[data-preview]');
    let artwork, key, previewRevision = 0;
    const localTime = value => {
      if (!value) return '';
      const date = new Date(value);
      return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };
    fields.campaign.onchange = async () => {
      const sequence = ++previewRevision;
      const row = rows.find(item => item.id === fields.campaign.value);
      fields.title.value = row?.name || '';
      fields.active.checked = !!row?.active;
      fields.priority.value = row?.priority || 0;
      fields.start.value = localTime(row?.starts_at);
      fields.end.value = localTime(row?.ends_at);
      fields.poster.value = '';
      campaignForm.querySelector('button').disabled = false;
      artwork = null;
      key = row?.image_key;
      preview.replaceChildren();
      if (!row) return;
      try {
        const [result] = await db('play80_campaigns?select=artwork&id=eq.' + row.id);
        if (sequence === previewRevision) preview.replaceChildren(image(result?.artwork, row.name));
      } catch (error) { status.textContent = error.message; }
    };
    fields.poster.onchange = async () => {
      const file = fields.poster.files[0];
      if (!file) return;
      const sequence = ++previewRevision;
      const submit = campaignForm.querySelector('button');
      submit.disabled = true;
      try {
        if (file.size > 10000000) throw Error('১০ এমবির ছোট ছবি দিন।');
        const bitmap = await createImageBitmap(file);
        const ratio = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
        canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        const data = canvas.toDataURL('image/webp', 0.78);
        if (!data.startsWith('data:image/webp;base64,') || data.length > 600000) throw Error('আরও ছোট ছবি দিন।');
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
        if (sequence !== previewRevision) return;
        key = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
        artwork = data;
        preview.replaceChildren(image(data, fields.title.value));
      } catch (error) { status.textContent = error.message; }
      finally { if (sequence === previewRevision) submit.disabled = false; }
    };
    handle(campaignForm, async () => {
      if (!key || !fields.title.value.trim()) throw Error('নাম ও পোস্টার নির্বাচন করুন।');
      const id = fields.campaign.value || crypto.randomUUID();
      const record = {name: fields.title.value.trim(), image_key: key, active: fields.active.checked,
        priority: Number(fields.priority.value), starts_at: fields.start.value ? new Date(fields.start.value).toISOString() : null,
        ends_at: fields.end.value ? new Date(fields.end.value).toISOString() : null};
      if (artwork) record.artwork = artwork;
      await db('play80_campaigns' + (fields.campaign.value ? '?id=eq.' + id : ''),
        fields.campaign.value ? 'PATCH' : 'POST', fields.campaign.value ? record : {id, ...record});
      const existing = rows.find(row => row.id === id);
      if (existing) Object.assign(existing, record);
      else { rows.push({id, ...record}); fields.campaign.add(new Option(record.name, id)); }
      fields.campaign.value = id;
      fields.campaign.selectedOptions[0].textContent = record.name;
    });
    void fields.campaign.onchange();
    show('প্রচার পরিচালনা');
  }
  return {manage, close};
}
