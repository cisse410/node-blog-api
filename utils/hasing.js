import { compare, hash } from 'bcryptjs'

export const doHash = async (value, saltRounds) => {
    const hashedValue = await hash(value, saltRounds)
    return hashedValue
}

export const doHashValidation = async (value, hashedValue) => {
    const result = await compare(value, hashedValue)
    return result
}