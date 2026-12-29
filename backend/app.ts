/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import makerRoutes from './routes/maker.js'
import authRoutes from './routes/auth.js'
import contactRoutes from './routes/contact.js'
import resourceRoutes from './routes/resources.js'
import orderRoutes from './routes/orders.js'
import productsRoutes from './routes/products.js'
import logisticsRoutes from './routes/logistics.js'
import folderRoutes from './routes/folders.js'
import postsRoutes from './routes/posts.js'
import settingsRoutes from './routes/settings.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
// const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/maker', makerRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/logistics', logisticsRoutes)
app.use('/api/folders', folderRoutes)
app.use('/api/posts', postsRoutes)
app.use('/api/settings', settingsRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
