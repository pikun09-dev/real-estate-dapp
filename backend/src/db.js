import { JSONFilePreset } from 'lowdb/node';

const defaultData = {
  users: [
    { id: 1, email: 'admin@example.com', password: 'admin123', role: 'admin' },
    { id: 2, email: 'user@example.com', password: 'user123', role: 'user' }
  ],
  properties: []
};

export const db = await JSONFilePreset('backend/data/db.json', defaultData);
