import mongoose, { Schema, Document } from "mongoose";

export type LeadStatus = "new" | "contacted" | "converted" | "lost";

export interface ILead extends Document {
  name: string;
  email: string;
  phone?: string;
  source?: string;
  message?: string;
  status: LeadStatus;
  owner: mongoose.Types.ObjectId;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    source: String,
    message: String,
    status: {
      type: String,
      enum: ["new", "contacted", "converted", "lost"],
      default: "new"
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

export const Lead = mongoose.model<ILead>("Lead", LeadSchema);


