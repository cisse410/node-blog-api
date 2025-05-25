import { compare, hash } from 'bcryptjs'
import createHmac from 'crypto'

export const doHash = async (value, saltRounds) => {
    const hashedValue = await hash(value, saltRounds)
    return hashedValue
}

export const doHashValidation = async (value, hashedValue) => {
    const result = await compare(value, hashedValue)
    return result
}

export const hmacProcess = (value, key) => {
	const result = createHmac('sha256', key).update(value).digest('hex');
	return result;
};