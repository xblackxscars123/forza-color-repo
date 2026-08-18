import dotenv from 'dotenv'
import { createClient } from '@libsql/client'

dotenv.config({ path: '.env.local' })

const url = process.env.TURSO_DATABASE_URL
const token = process.env.TURSO_AUTH_TOKEN || ''

console.log('Testing:', url)

async function test() {
  try {
    const client = createClient({ url, authToken: token })
    const result = await client.execute('SELECT 1 as test')
    console.log('Connection: SUCCESS')
    console.log('Result:', result.rows[0])
    await client.close()
  } catch (e: any) {
    console.log('Connection: FAILED')
    console.log('Error:', e.message)
  }
}

test()
