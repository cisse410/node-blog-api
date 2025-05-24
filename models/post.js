import mongoose from "mongoose"

const postSchema = mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Ce champ est obligatoire'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Ce champ est obligatoire'],
        trim: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true
})


export default mongoose.model('Post', postSchema)