import jwt from 'jsonwebtoken'

export const requireAuth = async (req, res, next) => {
    try {
        // Récupérer le cookie d'autorisation
        const cookie = req.cookies.Authorization
        if (!cookie) {
            return res.status(401).json({
                success: false,
                message: 'Accès non autorisé. Veuillez vous connecter.'
            })
        }

        // Extraire le token du cookie (enlever 'Bearer ')
        const token = cookie.split(' ')[1]
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token invalide'
            })
        }

        // Vérifier le token
        const decodedToken = jwt.verify(token, process.env.TOKEN_SECRET)
        if (!decodedToken) {
            return res.status(401).json({
                success: false,
                message: 'Token invalide ou expiré'
            })
        }

        // Ajouter les informations de l'utilisateur à la requête
        req.user = decodedToken
        next()
    } catch (error) {
        console.error('Erreur d\'authentification:', error)
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token invalide'
            })
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Session expirée. Veuillez vous reconnecter.'
            })
        }
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la vérification de l\'authentification'
        })
    }
}
