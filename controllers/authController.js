import jwt from 'jsonwebtoken'
import { transporter } from "../middlewares/sendMail.js"
import { acceptCodeVerification, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema, signinSchema, signupSchema } from "../middlewares/validator.js"
import User from '../models/user.js'
import { generateVerificationCode, hmacProcess } from '../utils/codeGenerator.js'
import { doHash, doHashValidation } from "../utils/hasing.js"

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
        const MS_PER_HOUR = 3600000; // 1 heure en millisecondes
        const TOKEN_DURATION = 3; // 3 heures
        
        res.cookie('Authorization', 'Bearer ' + token, {   
            expires: new Date(Date.now() + TOKEN_DURATION * MS_PER_HOUR),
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


export const sendVerificationCode = async (req, res) => {
    const { email } = req.body

    try {
        const existingUser = await User.findOne({ email })

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé !'
            })
        }

        if (existingUser.verified) {
            return res.status(400).json({
                success: false,
                message: 'Votre compte est déjà vérifié',
            })
        }        // Vérifier si un code précédent existe et n'est pas expiré (15 minutes)
        const CODE_VALIDITY = 15 * 60 * 1000; // 15 minutes en millisecondes
        if (existingUser.verificationCodeValidation && 
            Date.now() - existingUser.verificationCodeValidation < CODE_VALIDITY) {
            return res.status(400).json({
                success: false,
                message: 'Un code de vérification a déjà été envoyé. Veuillez attendre 24h avant d\'en demander un nouveau.'
            })
        }

        // Générer un nouveau code à 6 chiffres
        const validationCode = generateVerificationCode()
        
        // Envoyer l'email
        const infos = await transporter.sendMail({
            from: `#CISSE410 <${process.env.SENDING_EMAIL_ADDRESS}>`,
            to: existingUser.email,
            subject: 'Votre code de vérification',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1>Vérification de votre compte</h1>
                    <p>Voici votre code de vérification à 6 chiffres :</p>
                    <h2 style="letter-spacing: 3px; background: #f5f5f5; padding: 15px; text-align: center; font-size: 24px;">
                        ${validationCode}
                    </h2>
            <p>Ce code est valide pendant 15 minutes.</p>
                    <p>Si vous n'avez pas demandé ce code, veuillez ignorer cet email.</p>
                </div>
            `,
        })

        if (infos.accepted.includes(existingUser.email)) {
            // Hasher le code avant de le sauvegarder
            const hashedCode = hmacProcess(
                validationCode,
                process.env.HMAC_VERIFICATION_CODE_SECRET
            );
              // Mettre à jour l'utilisateur
            existingUser.verificationCode = hashedCode;
            existingUser.verificationCodeValidation = Date.now();
            const savedUser = await existingUser.save();
            
            // Vérifier que les champs sont bien sauvegardés
            console.log('Code saved:', {
                hasCode: !!savedUser.verificationCode,
                hasValidation: !!savedUser.verificationCodeValidation,
                validationTime: savedUser.verificationCodeValidation
            });
            
            return res.status(200).json({
                success: true,
                message: 'Code de validation envoyé! Veuillez vérifier votre boîte mail.'
            });
        }

        return res.status(400).json({
            success: false,
            message: 'Erreur lors de l\'envoi du code de validation!'
        });
    } catch (error) {
        console.error('Erreur lors de l\'envoi du code de vérification:', error);
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de l\'envoi du code de vérification'
        });
    }
}

export const verifyVerificationCode = async (req, res) => {
    const { email, providedCode } = req.body

    try {
        const { error, value } = acceptCodeVerification.validate({ email, providedCode })

        if (error) {
            return res.status(401).json({
                success: false,
                message: error.details[0].message
            })
        }        
        const codeValue = providedCode.toString()
        // Sélectionner explicitement les champs nécessaires avec un espace entre les champs
        const existingUser = await User.findOne({ email }).select('+verificationCode +verificationCodeValidation')
        
        // Ajouter un log pour debug
        console.log('User found:', {
            hasCode: !!existingUser?.verificationCode,
            hasValidation: !!existingUser?.verificationCodeValidation
        });

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: 'Aucun utilisateur trouvé dans la base !'
            })
        }

        if (existingUser.verified) {
            return res.status(400).json({
                success: false,
                message: 'Votre compte est déjà vérifié !'
            });
        }

        if (!existingUser.verificationCode || !existingUser.verificationCodeValidation) {
            return res.status(400).json({
                success: false,
                message: 'Aucun code de vérification n\'a été demandé. Veuillez d\'abord demander un code.'
            });        }
        
        // Vérifier si le code n'a pas expiré (15 minutes)
        const CODE_VALIDITY = 15 * 60 * 1000; // 15 minutes en millisecondes
        if (Date.now() - existingUser.verificationCodeValidation > CODE_VALIDITY) {
            return res.status(400).json({
                success: false,
                message: 'Le code de vérification a expiré. Veuillez en demander un nouveau.'
            });
        }

        // Vérifier le code
        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
        if (hashedCodeValue === existingUser.verificationCode) {
            // Mettre à jour le statut de vérification
            existingUser.verified = true;
            existingUser.verificationCode = undefined;
            existingUser.verificationCodeValidation = undefined;
            await existingUser.save();

            return res.status(200).json({
                success: true,
                message: 'Compte vérifié avec succès !'
            });
        }

        return res.status(400).json({
            success: false,
            message: 'Code de vérification incorrect'
        });
    } catch (error) {
        console.error('Erreur lors de la validation du code de vérification:'. error);
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la validation du code de vérification'
        })
    }
}

export const changePassword = async (req, res) => {
    const { userId, verified } = req.user
    const { oldPassword, newPassword} = req.body

    try {
        const {error, value } = changePasswordSchema.validate({ oldPassword, newPassword })
        if (error) {
            return res.status(401).json({
                success: false,
                message: error.details[0].message
            })
        }        if (!verified) {
            return res.status(401).json({
                success: false,
                message: "Votre compte n'est pas vérifié ! Vous devez d'abord procéder à une vérification !"
            })
        }

        // Récupérer l'utilisateur avec son mot de passe
        const existingUser = await User.findOne({ _id: userId }).select("+password")
        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: 'Utilisateur non trouvé'
            })
        }

        // Vérifier l'ancien mot de passe
        const isOldPasswordValid = await doHashValidation(oldPassword, existingUser.password)
        if (!isOldPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Ancien mot de passe incorrect'
            })
        }

        // Vérifier que le nouveau mot de passe est différent de l'ancien
        const isSamePassword = await doHashValidation(newPassword, existingUser.password)
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'Le nouveau mot de passe doit être différent de l\'ancien'
            })
        }

        // Hasher et sauvegarder le nouveau mot de passe
        const hashedPassword = await doHash(newPassword, 12)
        existingUser.password = hashedPassword
        await existingUser.save()

        return res.status(200).json({
            success: true,
            message: 'Mot de passe modifié avec succès !'
        })
    } catch (error) {
        console.error('Erreur lors du changement de mot de passe:'. error);
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors du changement de mot de passe'
        })
    }
}

export const sendForgotPasswordCode = async (req, res) => {
    const { email } = req.body

    try {
        // Validation des données
        const { error } = forgotPasswordSchema.validate({ email })
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        // Vérifier si l'utilisateur existe
        const existingUser = await User.findOne({ email })
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Aucun compte n\'est associé à cette adresse email'
            })
        }

        // Vérifier si un code précédent existe et n'est pas expiré (15 minutes)
        const CODE_VALIDITY = 15 * 60 * 1000; // 15 minutes en millisecondes
        if (existingUser.forgotPasswordCodeValidation && 
            Date.now() - existingUser.forgotPasswordCodeValidation < CODE_VALIDITY) {
            return res.status(400).json({
                success: false,
                message: 'Un code a déjà été envoyé. Veuillez attendre 15 minutes avant d\'en demander un nouveau.'
            })
        }

        // Générer un nouveau code
        const resetCode = generateVerificationCode()

        // Envoyer l'email
        const infos = await transporter.sendMail({
            from: `#CISSE410 <${process.env.SENDING_EMAIL_ADDRESS}>`,
            to: existingUser.email,
            subject: 'Réinitialisation de votre mot de passe',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1>Réinitialisation de mot de passe</h1>
                    <p>Vous avez demandé à réinitialiser votre mot de passe. Voici votre code :</p>
                    <h2 style="letter-spacing: 3px; background: #f5f5f5; padding: 15px; text-align: center; font-size: 24px;">
                        ${resetCode}
                    </h2>
                    <p>Ce code est valide pendant 15 minutes.</p>
                    <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
                </div>
            `,
        })

        if (infos.accepted.includes(existingUser.email)) {
            // Hasher le code avant de le sauvegarder
            const hashedCode = hmacProcess(
                resetCode,
                process.env.HMAC_VERIFICATION_CODE_SECRET
            )

            // Sauvegarder le code
            existingUser.forgotPasswordCode = hashedCode
            existingUser.forgotPasswordCodeValidation = Date.now()
            await existingUser.save()

            return res.status(200).json({
                success: true,
                message: 'Code de réinitialisation envoyé! Veuillez vérifier votre boîte mail.'
            })
        }

        return res.status(400).json({
            success: false,
            message: 'Erreur lors de l\'envoi du code de réinitialisation'
        })
    } catch (error) {
        console.error('Erreur lors de l\'envoi du code de réinitialisation:', error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de l\'envoi du code de réinitialisation'
        })
    }
}

export const resetPassword = async (req, res) => {
    const { email, providedCode, newPassword } = req.body

    try {
        // Validation des données
        const { error } = resetPasswordSchema.validate({ email, providedCode, newPassword })
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        const codeValue = providedCode.toString()
        // Récupérer l'utilisateur avec les champs nécessaires
        const existingUser = await User.findOne({ email })
            .select('+forgotPasswordCode +forgotPasswordCodeValidation')

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Aucun compte n\'est associé à cette adresse email'
            })
        }

        if (!existingUser.forgotPasswordCode || !existingUser.forgotPasswordCodeValidation) {
            return res.status(400).json({
                success: false,
                message: 'Aucune demande de réinitialisation n\'a été faite. Veuillez d\'abord demander un code.'
            })
        }

        // Vérifier si le code n'a pas expiré (15 minutes)
        const CODE_VALIDITY = 15 * 60 * 1000
        if (Date.now() - existingUser.forgotPasswordCodeValidation > CODE_VALIDITY) {
            return res.status(400).json({
                success: false,
                message: 'Le code de réinitialisation a expiré. Veuillez en demander un nouveau.'
            })
        }

        // Vérifier le code
        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET)
        if (hashedCodeValue !== existingUser.forgotPasswordCode) {
            return res.status(400).json({
                success: false,
                message: 'Code de réinitialisation incorrect'
            })
        }

        // Hasher et sauvegarder le nouveau mot de passe
        const hashedPassword = await doHash(newPassword, 12)
        existingUser.password = hashedPassword
        existingUser.forgotPasswordCode = undefined
        existingUser.forgotPasswordCodeValidation = undefined
        await existingUser.save()

        return res.status(200).json({
            success: true,
            message: 'Mot de passe réinitialisé avec succès ! Vous pouvez maintenant vous connecter.'
        })
    } catch (error) {
        console.error('Erreur lors de la réinitialisation du mot de passe:', error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la réinitialisation du mot de passe'
        })
    }
}