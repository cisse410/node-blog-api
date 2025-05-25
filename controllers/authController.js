import { signinSchema, signupSchema } from "../middlewares/validator.js"
import User from '../models/user.js'
import { doHash, doHashValidation } from "../utils/hasing.js"
import jwt from 'jsonwebtoken'

export const signup = async (req, res) => {
    const { email, password } = req.body

    try {
        // Validation des données
        const {error, value} = signupSchema.validate({email, password})
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        // Vérification si l'utilisateur existe
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Cet utilisateur existe déjà !"
            })
        }
        
        // Hashage du mot de passe
        const hashedPassword = await doHash(password, 12)

        // Création et sauvegarde de l'utilisateur
        const newUser = new User({
            email: email,
            password: hashedPassword,
        })
        const savedUser = await newUser.save()
        
        // Préparation de la réponse (sans le mot de passe)
        const userResponse = savedUser.toObject()
        delete userResponse.password

        return res.status(201).json({
            success: true,
            message: 'Inscription réussie! Merci de vous connecter avec vos nouveaux identifiants',
            user: userResponse
        })
    } catch (error) {
        console.error('Une erreur est survenue lors de l\'inscription:', error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de l\'inscription'
        })
    }
}

export const signin = async (req, res) => {
    const { email, password } = req.body

    try {
        // Validation des données
        const {error, value} = signinSchema.validate({email, password})
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }
        
        const existingUser = await User.findOne({ email }).select('+password')
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Aucun utilisateur trouvé dans la base !',
            })
        }
        const isPasswordValid = await doHashValidation(password, existingUser.password)
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Identifiants de connexion incorrects',
            })
        }

        const token = jwt.sign({
            userId: existingUser._id,
            email: existingUser.email,
            verified: existingUser.verified,
        }, process.env.TOKEN_SECRET)

        const HOURS_IN_MS = 3600000; // 1h en milliseconds
        const COOKIE_DURATION = 8; // hours
        
        res.cookie('Authorization', 'Bearer ' + token, {   
            expires: new Date(Date.now() + COOKIE_DURATION * HOURS_IN_MS),
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .json({
            success: true,
            token: token,
            message: 'Content de vous revoir !'
        })
    } catch (error) {
        console.error('Erreur lors de la connexion:', error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la connexion'
        })
    }
}

export const signout = async (req, res) => {
    try {
        res.clearCookie('Authorization', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .status(200)
        .json({
            success: true,
            message: 'Déconnexion réussie !'
        })
    } catch (error) {
        console.error('Erreur lors de la déconnexion:', error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la déconnexion'
        })
    }
}