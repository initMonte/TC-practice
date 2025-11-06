import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
  id: string;
  author: string;
  title: string;
  published: number;
  createdAt: Date;
  updatedAt: Date;
  toJSON(): any;
}

const BookSchema = new Schema<IBook>(
  {
    author: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    published: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const BookModel = mongoose.model<IBook>('Book', BookSchema);

