import fastify from 'fastify'
import cookie from '@fastify/cookie'
import { userRoutes } from './routes/userRoutes.js'
import { mealRoutes } from './routes/mealRoutes.js'

export const app = fastify()

app.addHook('preHandler', async (req) => {
  console.log(`[${req.method}] ${req.url}`)
})

app.register(cookie)

app.register(userRoutes, {
  prefix: '/users',
})

app.register(mealRoutes, {
  prefix: '/meals',
})
