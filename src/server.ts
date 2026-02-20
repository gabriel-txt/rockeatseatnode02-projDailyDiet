import { app } from './app.js'
import { env } from './env/index.js'

app.listen({ port: env.PORT }).then(() => {
  console.log(`Server Running! [http://localhost:${env.PORT}]`)
})
