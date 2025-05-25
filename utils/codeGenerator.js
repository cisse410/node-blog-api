import crypto from 'crypto';

export const generateVerificationCode = () => {
    // Génère un code à 6 chiffres avec des zéros au début si nécessaire
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const hmacProcess = (value, secret) => {
    return crypto
        .createHmac('sha256', secret)
        .update(value)
        .digest('hex');
};
