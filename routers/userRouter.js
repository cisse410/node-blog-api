import express from 'express'
import { sendVerificationCode, signin, signout, signup, verifyVerificationCode } from '../controllers/authController.js'
import { requireAuth } from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/signin', signin)
router.post('/signout', requireAuth, signout)
router.post('/send-verification-code', requireAuth, sendVerificationCode)
router.post('/verify-verification-code', requireAuth, verifyVerificationCode)

export default router