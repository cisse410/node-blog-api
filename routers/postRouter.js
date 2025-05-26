import express from 'express'
import { createPost, deletePost, getPostById, getPosts, updatePost } from '../controllers/postController.js'
import { requireAuth } from '../middlewares/authMiddleware.js'

const router = express.Router()


router.get('/', getPosts)
router.get('/:id', getPostById)
router.post('/', requireAuth, createPost)
router.put('/:id', requireAuth, updatePost)
router.delete('/:id', requireAuth, deletePost)


export default router