import { sql } from '@vercel/postgres';

export default async function handler(request, response) {
  const { method } = request;

  try {
    if (method === 'GET') {
      const { rows } = await sql`SELECT * FROM meds ORDER BY created_at ASC;`;
      return response.status(200).json(rows);
    } 
    
    if (method === 'POST') {
      const { name, dosage, timeWindow, status } = request.body;
      const { rows } = await sql`
        INSERT INTO meds (name, dosage, "timeWindow", status) 
        VALUES (${name}, ${dosage}, ${timeWindow}, ${status || 'pending'}) 
        RETURNING *;
      `;
      return response.status(201).json(rows[0]);
    } 
    
    if (method === 'PUT') {
      const { id, status } = request.body;
      const { rows } = await sql`
        UPDATE meds 
        SET status = ${status} 
        WHERE id = ${id} 
        RETURNING *;
      `;
      return response.status(200).json(rows[0]);
    } 
    
    if (method === 'DELETE') {
      const { id } = request.query;
      await sql`DELETE FROM meds WHERE id = ${id};`;
      return response.status(200).json({ success: true, id });
    }

    return response.status(405).json({ error: 'Method Not Allowed' });
  } catch (error) {
    console.error('Database Error:', error);
    return response.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}
