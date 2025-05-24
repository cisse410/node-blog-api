import { hash } from 'bcryptjs'

export const doHash = async (value, saltRounds) => {
    const hashedValue = await hash(value, saltRounds)
    return hashedValue
}