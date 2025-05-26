import cookieParser from 'cookie-parser'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import postsRouter from './routers/postRouter.js'
import userRouter from './routers/userRouter.js'

const app = express()

dotenv.config()

app.use(express.json())
app.use(cors())
app.use(helmet())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))

mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
            console.log('Connexion à la base de données réussie!')
        })
        .catch(error => {
            console.log('Une erreur est survenue lors de la connexion à la base de données', error)
        })

app.use('/api/auth', userRouter)
app.use('/api/posts', postsRouter)

app.listen(process.env.PORT, () => {
    console.log('Server running on port:', process.env.PORT)
})