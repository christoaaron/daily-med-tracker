import { sql } from '@vercel/postgres';

export default async function handler(request, response) {
  // Add a layer of security so only Vercel Cron can trigger this endpoint
  const authHeader = request.headers.authorization;
  if (
    process.env.CRON_SECRET && 
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return response.status(401).json({ error: 'Unauthorized operation.' });
  }

  try {
    // This updates the 'meds' table, setting all medication statuses back to 'pending'.
    const result = await sql`
      UPDATE meds 
      SET status = 'pending' 
      WHERE status = 'taken';
    `;
    
    return response.status(200).json({ 
      success: true, 
      message: 'Medication statuses reset to pending successfully.',
      updatedCount: result.rowCount
    });
  } catch (error) {
    return response.status(500).json({ 
      success: false, 
      error: 'Failed to reset medication status', 
      details: error.message 
    });
  }
}
