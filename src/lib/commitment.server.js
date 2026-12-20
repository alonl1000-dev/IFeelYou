const DAY = 86400000;

export async function addCommitmentRecord(sr, { clientId, appointmentId, type, settings }) {
  const now = Date.now();
  await sr.entities.CommitmentRecord.create({
    client_id: clientId,
    appointment_id: appointmentId,
    type,
    occurred_at: new Date(now).toISOString(),
    expires_at: new Date(now + settings.record_expiry_days * DAY).toISOString(),
  });
  return applyCommitmentPolicy(sr, clientId, settings);
}

// Active (not voided, not expired) records: 2+ → block booking for block_days.
export async function applyCommitmentPolicy(sr, clientId, settings) {
  const nowIso = new Date().toISOString();
  const recs = await sr.entities.CommitmentRecord.filter({ client_id: clientId, expires_at: { $gt: nowIso } });
  const active = recs.filter((r) => !r.voided_by);
  if (active.length < 2) return { active: active.length, blocked_until: null };
  const user = await sr.entities.User.get(clientId);
  if (user.booking_blocked_until && user.booking_blocked_until > nowIso) {
    return { active: active.length, blocked_until: user.booking_blocked_until };
  }
  const until = new Date(Date.now() + settings.block_days * DAY).toISOString();
  await sr.entities.User.update(clientId, { booking_blocked_until: until });
  return { active: active.length, blocked_until: until };
}

export async function activeCommitmentCount(sr, clientId) {
  const recs = await sr.entities.CommitmentRecord.filter({ client_id: clientId, expires_at: { $gt: new Date().toISOString() } });
  return recs.filter((r) => !r.voided_by).length;
}