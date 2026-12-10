function addCompletion(records, trackId, completedAt) {
  return [{ id: crypto.randomUUID(), trackId, completedAt, mood: '' }, ...records];
}

function updateMood(records, id, mood) {
  return records.map(record => record.id === id ? { ...record, mood } : record);
}

function updateNote(records, id, note) {
  return records.map(record => record.id === id ? { ...record, note } : record);
}

function mergeBackup(records, backup) {
  if (!backup || !Array.isArray(backup.records)) throw new Error('Invalid backup');
  for (const record of backup.records) {
    if (!record || typeof record.id !== 'string' || !record.id.trim() ||
        typeof record.trackId !== 'string' || !record.trackId.trim() ||
        typeof record.completedAt !== 'string' || !Number.isFinite(Date.parse(record.completedAt)) ||
        (record.mood !== undefined && typeof record.mood !== 'string') ||
        (record.note !== undefined && typeof record.note !== 'string')) {
      throw new Error('Invalid backup record');
    }
  }
  const ids = new Set(records.map(record => record.id));
  const added = [];
  for (const record of backup.records) {
    if (!ids.has(record.id)) {
      ids.add(record.id);
      added.push(record);
    }
  }
  return { records: [...records, ...added].sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)), added: added.length };
}

if (typeof module !== 'undefined') module.exports = { addCompletion, updateMood, updateNote, mergeBackup };
