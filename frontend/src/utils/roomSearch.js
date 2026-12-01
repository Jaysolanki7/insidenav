export function filterRoomsByQuery(rooms = [], query = '') {
  const cleanQ = String(query || '').trim().toLowerCase();
  if (!cleanQ) return rooms;

  const tokens = cleanQ.split(/\s+/).filter(Boolean);
  return rooms.filter((room) => {
    const searchable = [
      room.name,
      room.label,
      room.number,
      room.room_number,
      room.code,
      room.department,
      room.category,
      room.block,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return tokens.every((tok) => searchable.includes(tok));
  });
}
