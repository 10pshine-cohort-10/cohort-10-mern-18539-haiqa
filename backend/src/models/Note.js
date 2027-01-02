import mongoose from 'mongoose';

export const NOTE_COLORS = ['green', 'blue', 'yellow', 'pink', 'purple', 'grey'];

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, default: '', maxlength: 100000 },
    contentText: { type: String, default: '' },
    color: { type: String, enum: NOTE_COLORS, default: 'green' },
    pinned: { type: Boolean, default: false },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

noteSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Note', noteSchema);
