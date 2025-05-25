import express from 'express'
import { signup, signin, signout } from '../controllers/authController.js'
import { requireAuth } from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/signin', signin)
router.post('/signout', requireAuth, signout)

export default router