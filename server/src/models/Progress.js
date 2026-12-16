import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    algorithmId: {
      type: String,
      required: [true, 'Algorithm ID is required'],
      trim: true,
    },
    completed: {
      type: Boolean,
      default: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

progressSchema.index({ user: 1, algorithmId: 1 }, { unique: true })

export const Progress = mongoose.model('Progress', progressSchema)
