const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
const mongoose = require('mongoose')

const app = express()

dotenv.config()

app.use(express.json())
app.use(cors())
app.use(helmet())
app.use(cookieParser)
app.use(express.urlencoded({ extended: true }))

mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
            console.log('Connexion à la base de données réussie!')
        })
        .catch(error => {
            console.log('Une erreur est survenue lors de la connexion à la base de données', error)
        })

app.get('/', (req, res) => {
    res.json({ message: 'Bonjour depuis le seveur express'})
})

app.listen(process.env.PORT, () => {
    console.log('Server running on port:', process.env.PORT)
})