import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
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

app.listen(process.env.PORT, () => {
    console.log('Server running on port:', process.env.PORT)
})