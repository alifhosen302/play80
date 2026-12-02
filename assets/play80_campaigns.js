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
    return account && ['player','owner'].includes(account.app_metadata?.role || 'player')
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
      // Android document picker backgrounds the WebView. Keep the Owner form alive.
      if (dialog.open && dialog.getAttribute('aria-label') !== 'PLAY80 প্রচার') return;
      revision++;
      if (currentScreen === 'home' && dialog.open && dialog.getAttribute('aria-label') === 'PLAY80 প্রচার') close();
      shownForVisit = false;
      return;
    }
    void dashboard();
  });
  window.addEventListener('online', dashboard);
  document.addEventListener('play80:before-back', event => {
    if (dialog.open) { event.preventDefault(); close(); }
  });
  const ownerRows = 'play80_campaigns?select=id,name,image_key,active,priority,starts_at,ends_at&order=name,id';
  const rowPath = id => 'play80_campaigns?id=eq.' + encodeURIComponent(id);
  async function loadArtwork(id) {
    const [record] = await db(rowPath(id) + '&select=artwork');
    return record?.artwork;
  }
  function readPosterFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      let timer;
      const finish = (error, value) => {
        clearTimeout(timer);
        reader.onload = reader.onerror = reader.onabort = null;
        if (error) reject(error); else resolve(value);
      };
      reader.onload = () => finish(null, reader.result);
      reader.onerror = () => finish(Error('ছবিটি পড়া যায়নি।'));
      reader.onabort = () => finish(Error('ছবি পড়া বন্ধ হয়েছে।'));
      timer = setTimeout(() => {
        finish(Error('ছবি পড়তে বেশি সময় লাগছে। আবার বাছাই করুন।'));
        try { reader.abort(); } catch (_) {}
      }, 15000);
      try { reader.readAsDataURL(file); } catch (error) { finish(error); }
    });
  }
  function decodePoster(source) {
    return new Promise((resolve, reject) => {
      const photo = new Image();
      let timer;
      const finish = (error) => {
        clearTimeout(timer);
        photo.onload = photo.onerror = null;
        if (error) reject(error); else resolve(photo);
      };
      photo.onload = () => finish();
      photo.onerror = () => finish(Error('ছবিটি খোলা যায়নি।'));
      timer = setTimeout(() => finish(Error('ছবি প্রস্তুত করতে বেশি সময় লাগছে।')), 15000);
      photo.src = source;
    });
  }
  async function encodePoster(file) {
    if (file.size > 10000000) throw Error('১০ এমবির ছোট ছবি দিন।');
    if (file.type && !['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('PNG, JPG অথবা WebP ছবি দিন।');
    const source = await readPosterFile(file);
    let artwork;
    {
      const photo = await decodePoster(source);
      if (!photo.naturalWidth || !photo.naturalHeight) throw Error('ছবির আকার সঠিক নয়।');
      const ratio = Math.min(1, 960 / Math.max(photo.naturalWidth, photo.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(photo.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(photo.naturalHeight * ratio));
      canvas.getContext('2d').drawImage(photo, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.78,0.66,0.54]) {
        artwork = canvas.toDataURL('image/webp', quality);
        if (artwork.length <= 600000) break;
      }
    }
    if (!artwork.startsWith('data:image/webp;base64,') || artwork.length > 600000) throw Error('আরও ছোট ছবি দিন।');
    const bytes = crypto.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(artwork))) :
      crypto.getRandomValues(new Uint8Array(32));
    const image_key = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
    return {artwork, image_key};
  }

  async function gallery() {
    const owner = user();
    if (owner?.app_metadata?.role !== 'owner') return;
    const current = ++revision;
    const rows = await db(ownerRows);
    const valid = () => current === revision && user()?.id === owner.id && user()?.app_metadata?.role === 'owner';
    if (!valid()) return;
    panel.innerHTML = `<h2>পপআপ ছবি</h2>
      <div class="play80-poster-list"></div>
      <section data-gallery-preview hidden><h3 data-gallery-name></h3><div data-gallery-art></div>
      <button type="button" data-poster-remove>ছবি মুছুন</button><span data-confirm-remove hidden><span></span> <button type="button" data-yes>হ্যাঁ, মুছুন</button> <button type="button" data-no>বাতিল</button></span></section>
      <form><h3>নতুন ছবি যোগ করুন</h3>
      <label>ছবি বাছাই <input type="file" name="poster" accept="image/png,image/jpeg,image/webp" multiple required></label>
      <label><input name="activate" type="checkbox" checked> আপলোড শেষে গেমের পপআপে চালু করুন</label>
      <div data-upload-preview></div>
      <button>ছবি আপলোড করুন</button></form><p role="status"></p>`;
    const list = panel.querySelector('.play80-poster-list');
    const preview = panel.querySelector('[data-gallery-preview]');
    const art = panel.querySelector('[data-gallery-art]');
    const remove = panel.querySelector('[data-poster-remove]');
    const form = panel.querySelector('form');
    const submit = form.querySelector('button');
    const status = panel.querySelector('[role=status]');
    const confirmation = preview.querySelector("[data-confirm-remove]");
    let preparing = Promise.resolve(), submitting = false;
    let selected, selection = 0, staged = [], upload = 0;
    if (!rows.length) list.textContent = 'এখনো কোনো ছবি নেই।';
    for (const row of rows) {
      const item = document.createElement('button');
      item.type = 'button';
      item.textContent = row.name + (row.active ? ' · সক্রিয়' : '');
      item.onclick = async () => {
        const request = ++selection;
        confirmation.hidden = true;
        selected = row;
        preview.hidden = false;
        preview.querySelector('[data-gallery-name]').textContent = row.name;
        art.textContent = 'ছবি লোড হচ্ছে…';
        try {
          const source = await loadArtwork(row.id);
          if (valid() && request === selection) art.replaceChildren(image(source, row.name));
        } catch (error) {
          if (valid() && request === selection) art.textContent = error.message;
        }
      };
      list.append(item);
    }
    remove.onclick = () => {
      if (!selected || !valid()) return;
      confirmation.firstElementChild.textContent = "“" + selected.name + "” ছবিটি স্থায়ীভাবে মুছবেন?";
      confirmation.hidden = false;
    };
    confirmation.querySelector("[data-no]").onclick = () => { confirmation.hidden = true; };
    confirmation.querySelector("[data-yes]").onclick = async () => {
      const row = selected;
      if (!row || !valid() || confirmation.hidden || remove.disabled) return;
      confirmation.hidden = true;
      remove.disabled = true;
      try {
        await db(rowPath(row.id), 'DELETE');
        const remaining = await db(rowPath(row.id) + '&select=id');
        if (remaining.length) throw Error('ছবি মোছা যায়নি। আবার চেষ্টা করুন।');
        if (valid()) await gallery();
      } catch (error) { status.textContent = error.message; }
      finally { remove.disabled = false; }
    };
    submit.disabled = true;
    const prepareSelection = async () => {
      const request = ++upload;
      const files = Array.from(form.elements.poster.files);
      staged = []; submit.disabled = true; status.textContent = '';
      const uploadPreview = form.querySelector('[data-upload-preview]');
      uploadPreview.replaceChildren();
      if (files.length > 12) { status.textContent = 'একবারে সর্বোচ্চ ১২টি ছবি বাছাই করুন।'; return; }
      submit.disabled = !files.length;
      if(files.length) status.textContent = 'ছবি প্রস্তুত হচ্ছে…';
      const accepted = [], errors = [], registered = new Set(rows.map(row => row.image_key)), seen = new Set();
      for (const [index,file] of files.entries()) {
        if (!valid() || request !== upload) return;
        status.textContent = 'ছবি প্রস্তুত হচ্ছে… ' + (index + 1) + '/' + files.length;
        const name = Array.from(file.name.replace(/\.[^.]+$/, '').trim()).slice(0,90).join('') || 'PLAY80 ছবি ' + (index+1);
        try {
          const poster = await encodePoster(file);
          if (!valid() || request !== upload) return;
          if (registered.has(poster.image_key) || seen.has(poster.artwork)) throw Error('ছবিটি আগে যোগ হয়েছে বা বাছাই করা আছে।');
          seen.add(poster.artwork); accepted.push({name,...poster});
          uploadPreview.append(image(poster.artwork, name));
        } catch (error) {
          errors.push(name + ' — ' + error.message);
        }
      }
      if (!valid() || request !== upload) return;
      staged = accepted;
      submit.disabled = !staged.length;
      status.textContent = [staged.length + 'টি ছবি প্রস্তুত।', ...errors].join(' ');
    };
    form.elements.poster.onchange = () => { preparing = prepareSelection(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (submitting || !valid()) return;
      submitting = true;
      form.elements.poster.disabled = true;
      await preparing;
      if (!staged.length || !valid()) {
        submitting = false;
        form.elements.poster.disabled = false;
        return;
      }
      const activate = form.elements.activate.checked;
      submit.disabled = true;
      form.elements.poster.disabled = true;
      form.elements.activate.disabled = true;
      let added = 0;
      const remaining = [], errors = [];
      let settingError = '';
      for (const record of staged) {
        if (!valid()) return;
        try {
          await db('play80_campaigns', 'POST', {...record, active: activate, priority: 0});
          added++;
          status.textContent = added + 'টি ছবি আপলোড হয়েছে।';
        } catch (error) {
          // If the network lost a committed response, treat the existing row as uploaded.
          const found = await db('play80_campaigns?select=id&image_key=eq.' + encodeURIComponent(record.image_key)).catch(()=>[]);
          if (found.length) added++;
          else { remaining.push(record); errors.push(record.name + ' — ' + error.message); }
        }
      }
      if (added && activate && valid()) {
        try { await db('play80_popup_settings?singleton=eq.true', 'PATCH', {enabled:true}); }
        catch (_) { settingError = 'পপআপ সুইচ সেভ হয়নি। ক্যাম্পেইন সেটিংস থেকে চালু করুন।'; }
      }
      if (!valid()) return;
      if (!remaining.length && added) {
        await gallery();
        const message = panel.querySelector('[role=status]');
        if (message) message.textContent = added + 'টি ছবি আপলোড হয়েছে। ' + settingError;
        return;
      }
      submitting = false;
      staged = remaining;
      status.textContent = [added + 'টি আপলোড হয়েছে।', settingError, ...errors].filter(Boolean).join(' ');
      submit.disabled = !remaining.length;
      form.elements.poster.disabled = false;
      form.elements.activate.disabled = false;
    };
    show('পপআপ ছবি');
  }

  async function manage() {
    if (user()?.app_metadata?.role !== 'owner') return;
    const current = ++revision;
    const [rows, [settings]] = await Promise.all([
      db(ownerRows),
      db('play80_popup_settings?select=enabled,max_count'),
    ]);
    if (current !== revision || user()?.app_metadata?.role !== 'owner') return;
    panel.innerHTML = `<h2>ক্যাম্পেইন সেটিংস</h2>
      <form><label><input type="checkbox" name="enabled"> পপআপ চালু</label>
      <button>পপআপ সেটিংস সেভ</button></form>
      <form><label>ক্যাম্পেইন <select name="campaign"><option value="">ছবি নির্বাচন করুন</option></select></label>
      <label>নাম <input name="title" maxlength="90" required></label>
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
    let previewRevision = 0;
    const localTime = value => {
      if (!value) return '';
      const date = new Date(value);
      return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };
    fields.campaign.onchange = async () => {
      const sequence = ++previewRevision;
      const row = rows.find(item => item.id === fields.campaign.value);
      campaignForm.querySelector('button').disabled = !row;
      fields.title.value = row?.name || '';
      fields.active.checked = !!row?.active;
      fields.priority.value = row?.priority || 0;
      fields.start.value = localTime(row?.starts_at);
      fields.end.value = localTime(row?.ends_at);
      preview.replaceChildren();
      if (!row) return;
      try {
        const source = await loadArtwork(row.id);
        if (sequence === previewRevision) preview.replaceChildren(image(source, row.name));
      } catch (error) { status.textContent = error.message; }
    };
    handle(campaignForm, async () => {
      const row = rows.find(item => item.id === fields.campaign.value);
      const name = fields.title.value.trim();
      if (!row || !name) throw Error('ছবি নির্বাচন করে নাম দিন।');
      const record = {name, active: fields.active.checked, priority: Number(fields.priority.value),
        starts_at: fields.start.value ? new Date(fields.start.value).toISOString() : null,
        ends_at: fields.end.value ? new Date(fields.end.value).toISOString() : null};
      await db(rowPath(row.id), 'PATCH', record);
      Object.assign(row, record);
      const option = Array.from(fields.campaign.options).find(item => item.value === row.id);
      option.textContent = name;
    });
    void fields.campaign.onchange();
    show('ক্যাম্পেইন সেটিংস');
  }
  return {gallery, manage, close};
}
