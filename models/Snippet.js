// models/Snippet.js
import mongoose from "mongoose";

const SnippetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    code: {
      type: String,
      required: [true, "Code/Command is required"],
    },
    language: {
      type: String,
      required: [true, "Language/type is required"],
      default: "bash",
      enum: [
        "bash",
        "shell",
        "powershell",
        "yaml",
        "json",
        "dockerfile",
        "nginx",
        "javascript",
        "python",
        "xml",
        "toml",
        "ini",
        "sql",
        "go",
        "ruby",
        "java",
        "text",
        "markdown",
      ],
    },
    description: {
      type: String,
      default: "",
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      required: [true, "Topic is required"],
    },
    tags: {
      type: [String],
      default: [],
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: String,
      required: [true, "User ID is required"],
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Text index for search
SnippetSchema.index(
  { title: "text", code: "text", tags: "text" },
  { language_override: "lang" }, // 'language' field কে MongoDB text index override হিসেবে treat করবে না
);
SnippetSchema.index({ userId: 1, topic: 1 });

export default mongoose.models.Snippet ||
  mongoose.model("Snippet", SnippetSchema);
