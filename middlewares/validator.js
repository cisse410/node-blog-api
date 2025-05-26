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
                    tlds: { allow: ['sn', 'com', 'net'] }
                }),
    providedCode: joi.number()
                        .required()
                        .min(100000)
                        .max(999999)
                        .messages({
                            'number.base': 'Le code doit être un nombre',
                            'number.empty': 'Le code est requis',
                            'number.min': 'Le code doit contenir 6 chiffres',
                            'number.max': 'Le code doit contenir 6 chiffres',
                        })
})

export const changePasswordSchema = joi.object({
    newPassword: joi.string()
                .required()
                .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'), 
                    'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.'),
    oldPassword: joi.string()
                .required()
})

export const forgotPasswordSchema = joi.object({
    email: joi.string()
            .required()
            .email({
                tlds: { allow: ['sn', 'com', 'net'] }
            })
            .message('Veuillez fournir une adresse email valide')
})

export const resetPasswordSchema = joi.object({
    email: joi.string()
            .required()
            .email({
                tlds: { allow: ['sn', 'com', 'net'] }
            })
            .message('Veuillez fournir une adresse email valide'),
    providedCode: joi.number()
            .required()
            .min(100000)
            .max(999999)
            .messages({
                'number.base': 'Le code doit être un nombre',
                'number.empty': 'Le code est requis',
                'number.min': 'Le code doit contenir exactement 6 chiffres',
                'number.max': 'Le code doit contenir exactement 6 chiffres'
            }),
    newPassword: joi.string()
            .required()
            .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d]{8,}$'),
                'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.')
})

export const createPostSchema = joi.object({
    title: joi.string()
                .required()
                .min(3),
    description: joi.string()
                    .required()
                    .min(5),
    userId: joi.string()
                .required()
})