import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Check if DATABASE_URL is loaded from .env
console.log('[INFO] DATABASE_URL loaded:', !!process.env.DATABASE_URL);

// PostgreSQL connection pool
// Render PostgreSQL needs SSL even when running locally
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: {
        rejectUnauthorized: false,
    },

    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

// Runs whenever DB connection is created
pool.on('connect', () => {
    console.log('[INFO] Database connected');
});

// Handles unexpected DB errors
pool.on('error', (err) => {
    console.error('[ERROR] Unexpected database error:', err.message);
});

// Create table and indexes
export async function initDatabase() {
    const client = await pool.connect();

    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS member_analyses (
                id SERIAL PRIMARY KEY,
                member_id VARCHAR(255),
                member_name VARCHAR(255) NOT NULL,
                member_email VARCHAR(255),
                member_title VARCHAR(255),
                member_timezone VARCHAR(100),

                fit_score INTEGER NOT NULL,
                insights JSONB,
                recommendations JSONB,
                research_data JSONB,

                analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                sent_to_slack BOOLEAN DEFAULT FALSE,
                sent_to_slack_at TIMESTAMP,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_member_id 
            ON member_analyses(member_id);
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_analyzed_at 
            ON member_analyses(analyzed_at);
        `);

        console.log('[INFO] Database schema initialized');
    } catch (error) {
        console.error('[ERROR] Failed to initialize database:', error.message);
        throw error;
    } finally {
        client.release();
    }
}

// Save member AI analysis
export async function saveMemberAnalysis(memberInfo, analysis, researchData) {
    const client = await pool.connect();

    try {
        const result = await client.query(
            `
            INSERT INTO member_analyses (
                member_id,
                member_name,
                member_email,
                member_title,
                member_timezone,
                fit_score,
                insights,
                recommendations,
                research_data
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb)
            RETURNING id;
            `,
            [
                memberInfo.id || null,
                memberInfo.name,
                memberInfo.email || null,
                memberInfo.title || null,
                memberInfo.timezone || null,
                analysis.fitScore,
                JSON.stringify(analysis.insights || []),
                JSON.stringify(analysis.recommendations || []),
                JSON.stringify(researchData || []),
            ]
        );

        const analysisId = result.rows[0].id;

        console.log(`[INFO] Saved analysis to database with ID: ${analysisId}`);

        return analysisId;
    } catch (error) {
        console.error('[ERROR] Failed to save analysis:', error.message);
        throw error;
    } finally {
        client.release();
    }
}

// Mark analysis as posted to Slack
export async function markAsSentToSlack(analysisId) {
    const client = await pool.connect();

    try {
        await client.query(
            `
            UPDATE member_analyses
            SET 
                sent_to_slack = TRUE,
                sent_to_slack_at = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1;
            `,
            [analysisId]
        );

        console.log(`[INFO] Analysis ${analysisId} marked as sent to Slack`);
    } catch (error) {
        console.error('[ERROR] Failed to mark as sent:', error.message);
        throw error;
    } finally {
        client.release();
    }
}

// Close DB pool when app shuts down
export async function closeDatabase() {
    await pool.end();
    console.log('[INFO] Database connection pool closed');
}

export default pool;