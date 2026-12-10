import { app } from './app'
import { env } from './lib/env'

// Punto centralizado solo up del servidor //
export default {
  port : env.PORT,
  fetch : app.fetch
}