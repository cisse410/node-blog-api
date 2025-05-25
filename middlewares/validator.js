import joi from 'joi'

export const signupSchema = joi.object({
    email: joi.string()
            .min(6)
            .message('L\'email doit contenir au moins 6 caractères')
            .required('Ce champ est obligatoire')
            .email({
                tlds: { allow: ['sn', 'com', 'net'] }
            })
            .message('Saisir un mail valide'),
    password: joi.string()
                .required()
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'), 
                    'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.'),
})

export const signinSchema = joi.object({
    email: joi.string()
            .min(6)
            .message('L\'email doit contenir au moins 6 caractères')
            .required('Ce champ est obligatoire')
            .email({
                tlds: { allow: ['sn', 'com', 'net'] }
            })
            .message('Saisir un mail valide'),
    password: joi.string()
                .required()
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'), 
                    'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.'),
})

export const acceptCodeVerification = joi.object({
    email: joi.string()
                .min(6)
                .max(60)
                .required()
                .email({
                    tlds: ['sn', 'com', 'net']
                }),
    providedCode: joi.number()
                        .required()
})

export const changePasswordSchema = joi.object({
    newPassword: joi.string()
                .required()
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'), 
                    'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.'),
    oldPassword: joi.string()
                .required()
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'), 
                    'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.'),
})