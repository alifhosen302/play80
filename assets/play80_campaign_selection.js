// Select only bundled, approved images from campaigns active at dashboard entry.
function selectDashboardCampaigns(settings, campaigns, approvedImages, now = Date.now(), random = Math.random) {
  if (!settings?.enabled || ![1, 2].includes(settings.max_count)) return [];
  const candidates = campaigns.filter(campaign => {
    if (!campaign.active || !Object.hasOwn(approvedImages, campaign.image_key)) return false;
    const start = campaign.starts_at == null ? -Infinity : Date.parse(campaign.starts_at);
    const end = campaign.ends_at == null ? Infinity : Date.parse(campaign.ends_at);
    return start <= now && now < end;
  });
  const chosen = [];
  const count = 1 + Math.floor(random() * settings.max_count);
  while (chosen.length < count && candidates.length) {
    const priority = Math.max(...candidates.map(row => row.priority));
    const group = candidates.filter(row => row.priority === priority);
    const selected = group[Math.floor(random() * group.length)];
    chosen.push(selected);
    for (let i = candidates.length - 1; i >= 0; i--) {
      if (approvedImages[candidates[i].image_key] === approvedImages[selected.image_key]) candidates.splice(i, 1);
    }
  }
  return chosen;
}
if (typeof module !== 'undefined') module.exports = { selectDashboardCampaigns };
