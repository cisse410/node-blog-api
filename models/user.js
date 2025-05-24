const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Ce champ est obligatoire'],
        trim: true,
        unique: [true, 'Ce mail existe déjà'],
        lowercase: true,
    },
    password: {
        type: String,
        required: [true, 'Ce champ est obligatoire'],
        trim: true,
        select: false
    },
    verified: {
        type: Boolean,
        default: false,
    },
    verificationCode: {
        type: String,
        select: false,
    },
    verificationCodeValidation: {
        type: Number,
        select: false,
    },
    forgotPasswordCode: {
        type: String,
        select: false,
    },
    forgotPasswordCodeValidation: {
        type: Number,
        select: false,
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('User', userSchema)