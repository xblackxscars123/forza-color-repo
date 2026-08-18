import { createClient } from '@libsql/client'
import fs from 'fs'
import path from 'path'

const DB_URL = process.env.TURSO_DATABASE_URL!
const DB_TOKEN = process.env.TURSO_AUTH_TOKEN || ''

if (!DB_URL) {
  console.error('❌ TURSO_DATABASE_URL not set in environment')
  process.exit(1)
}

async function runMigrations() {
  console.log('🚀 Running Turso database migrations...\n')

  const client = createClient({
    url: DB_URL,
    authToken: DB_TOKEN || '',
  })

  const migrationsDir = path.join(process.cwd(), 'migrations')
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    console.log(`📄 Running ${file}...`)
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')

    // Split by semicolon and run each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0)

    for (const stmt of statements) {
      try {
        await client.execute(stmt)
      } catch (e) {
        const error = e instanceof Error ? e : new Error(String(e))
        // Ignore "already exists" errors for idempotent migrations
        if (!error.message.includes('already exists')) {
          console.error(`   ❌ Failed: ${error.message}`)
          console.error(`   Statement: ${stmt.slice(0, 100)}...`)
          throw error
        }
      }
    }

    console.log(`   ✅ ${file} completed`)
  }

  console.log('\n✅ All migrations completed!')

  // Verify tables
  console.log('\nVerifying tables...')
  const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
  const tables = result.rows.map(r => r.name)
  console.log('Tables:', tables.join(', '))

  await client.close()
}

runMigrations().catch(e => {
  console.error('Migration failed:', e)
  process.exit(1)
})
