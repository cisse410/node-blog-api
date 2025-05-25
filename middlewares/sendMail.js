import dotenv from 'dotenv';
import { createTransport } from "nodemailer";

// Charger les variables d'environnement
dotenv.config();

// Vérifier que les variables d'environnement nécessaires sont définies
if (!process.env.SENDING_EMAIL_ADDRESS || !process.env.GOOGLE_APP_PASSWORD) {
    console.error('Erreur: Variables d\'environnement EMAIL manquantes');
    process.exit(1);
}

// Création du transporteur avec une configuration plus détaillée
export const transporter = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.SENDING_EMAIL_ADDRESS,
        pass: process.env.GOOGLE_APP_PASSWORD
    }
});

// Vérifier la configuration du transporteur
transporter.verify(function(error, success) {
    if (error) {
        console.error('Erreur de configuration SMTP:', error);
    } else {
        console.log('Serveur SMTP prêt à envoyer des emails');
    }
});