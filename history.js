function addCompletion(records, trackId, completedAt) {
  return [{ id: crypto.randomUUID(), trackId, completedAt, mood: '' }, ...records];
}

function updateMood(records, id, mood) {
  return records.map(record => record.id === id ? { ...record, mood } : record);
}

function updateNote(records, id, note) {
  return records.map(record => record.id === id ? { ...record, note } : record);
}

if (typeof module !== 'undefined') module.exports = { addCompletion, updateMood, updateNote };
