import express from 'express'
import {
    changePassword,
    resetPassword,
    sendForgotPasswordCode,
    sendVerificationCode,
    signin,
    signout,
    signup,
    verifyVerificationCode
} from '../controllers/authController.js'
import { requireAuth } from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/signin', signin)
router.post('/signout', requireAuth, signout)
router.post('/send-verification-code', requireAuth, sendVerificationCode)
router.post('/verify-verification-code', requireAuth, verifyVerificationCode)
router.post('/change-password', requireAuth, changePassword)
router.post('/forgot-password', sendForgotPasswordCode)
router.post('/reset-password', resetPassword)

export default router