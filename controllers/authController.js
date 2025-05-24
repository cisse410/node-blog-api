import { signupSchema } from "../middlewares/validator.js"
import User from '../models/user.js'
import { doHash } from "../utils/hasing.js"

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