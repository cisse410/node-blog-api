import { createPostSchema } from '../middlewares/validator.js'
import Post from '../models/post.js'

export const getPosts = async (req, res) => {
    const { page = 1 } = req.query
    const postsPerPage = 10

    try {
        // Validation de la page
        const pageNumber = parseInt(page)
        if (isNaN(pageNumber) || pageNumber < 1) {
            return res.status(400).json({
                success: false,
                message: 'Le numéro de page doit être un nombre positif'
            })
        }

        // Calcul du skip
        const skip = (pageNumber - 1) * postsPerPage

        // Récupération des posts avec le count total
        const [posts, total] = await Promise.all([
            Post.find()
                .sort({ createdAt: -1})
                .skip(skip)
                .limit(postsPerPage)
                .populate({
                    path: 'userId',
                    select: 'email',
                }),
            Post.countDocuments()
        ])

        return res.status(200).json({
            success: true,
            message: 'Liste des articles récupérée avec succès',
            posts,
            pagination: {
                page: pageNumber,
                totalPages: Math.ceil(total / postsPerPage),
                totalPosts: total,
                hasMore: skip + posts.length < total
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la récupération des articles',
            error: error.message
        })
    }
}
export const getPostById = async (req, res) => {
    const { id } = req.params

    try {
        // Validation de l'ID MongoDB
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'ID d\'article invalide'
            })
        }

        const post = await Post.findById(id).populate({
            path: 'userId',
            select: 'email'
        })

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Article récupéré avec succès',
            post
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la récupération de l\'article',
            error: error.message
        })
    }
}

export const createPost = async (req, res) => {
    const { title, description } = req.body
    const { userId } = req.user

    try {
        // Validation avec Joi
        const { error, value } = createPostSchema.validate({
            title,
            description,
            userId
        })

        if (error) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: error.details.map(detail => detail.message)
            })
        }

        // Création du post
        const createdPost = await Post.create({
            title: value.title.trim(),
            description: value.description.trim(),
            userId: value.userId
        })

        return res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            post: createdPost
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la création de l\'article',
            error: error.message
        })
    }
}

export const updatePost = async (req, res) => {
    const { id } = req.params
    const { title, description } = req.body
    const { userId } = req.user

    try {
        // Validation de l'ID
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'ID d\'article invalide'
            })
        }

        // Vérification de l'existence du post
        const post = await Post.findById(id)
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            })
        }

        // Vérification que l'utilisateur est le propriétaire
        if (post.userId.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Vous n\'êtes pas autorisé à modifier cet article'
            })
        }

        // Validation des données
        const { error, value } = createPostSchema.validate({
            title: title || post.title,
            description: description || post.description,
            userId
        })

        if (error) {
            return res.status(400).json({
                success: false,
                message: 'Données invalides',
                errors: error.details.map(detail => detail.message)
            })
        }

        // Mise à jour du post
        const updatedPost = await Post.findByIdAndUpdate(
            id,
            {
                title: value.title.trim(),
                description: value.description.trim()
            },
            { new: true }
        ).populate({
            path: 'userId',
            select: 'email'
        })

        return res.status(200).json({
            success: true,
            message: 'Article mis à jour avec succès',
            post: updatedPost
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la mise à jour de l\'article',
            error: error.message
        })
    }
}

export const deletePost = async (req, res) => {
    const { id } = req.params
    const { userId } = req.user

    try {
        // Validation de l'ID
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'ID d\'article invalide'
            })
        }

        // Vérification de l'existence du post
        const post = await Post.findById(id)
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            })
        }

        // Vérification que l'utilisateur est le propriétaire
        if (post.userId.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Vous n\'êtes pas autorisé à supprimer cet article'
            })
        }

        // Suppression du post
        await Post.findByIdAndDelete(id)

        return res.status(200).json({
            success: true,
            message: 'Article supprimé avec succès'
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Une erreur est survenue lors de la suppression de l\'article',
            error: error.message
        })
    }
}