import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('production'),
  DATABASE_URL: z.string(),
  PORT: z.coerce.number().default(3000),
  COOKIE_MAX_AGE: z.coerce.number().default(604800), // Default: 7 days
  DATABASE_CLIENT: z.enum(['sqlite', 'pg']),
})

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
  console.error('❌ Variáveis de ambiente inválidas:')
  console.error(parsedEnv.error.format())
  throw new Error('Invalid environment variables')
}

export const env = parsedEnv.data
