import type { FastifyInstance } from 'fastify'
import { db } from '../database.js'
import z from 'zod'
import { randomUUID } from 'node:crypto'
import { env } from '../env/index.js'

export async function userRoutes(app: FastifyInstance) {
  // Criação de Usuário
  app.post('/', async (req, res) => {
    const getUserParamsSchema = z.object({
      name: z.string(),
    })

    const { name } = getUserParamsSchema.parse(req.body)

    let sessionId: string | undefined = req.cookies.sessionId

    if (!sessionId) {
      sessionId = randomUUID()

      res.cookie('sessionId', sessionId, {
        path: '/',
        maxAge: env.COOKIE_MAX_AGE, // 7 Days
      })
    }

    const userCreated = await db('users')
      .insert({
        id: randomUUID(),
        name,
      })
      .returning('*')
    return res.status(201).send(['User Created!', userCreated])
  })
}
