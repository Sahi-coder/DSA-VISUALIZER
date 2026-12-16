import mongoose from 'mongoose'

const savedInputSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    algorithmId: {
      type: String,
      required: [true, 'Algorithm ID is required'],
      trim: true,
    },
    label: {
      type: String,
      required: [true, 'Label is required'],
      trim: true,
      maxlength: [80, 'Label must be at most 80 characters'],
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Input payload is required'],
    },
  },
  { timestamps: true }
)

savedInputSchema.index({ user: 1, algorithmId: 1, createdAt: -1 })

export const SavedInput = mongoose.model('SavedInput', savedInputSchema)
