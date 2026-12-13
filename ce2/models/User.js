/**
 * User.js
 * Mongoose model for ChronicOne users.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    conditions: {
      type: [String],
      default: []
    },
    habits: {
      type: [String],
      default: []
    },
    theme: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark'
    },
    preferences: {
      reminderSettings: {
        enabled: { type: Boolean, default: true },
        time: { type: String, default: '08:00' },
        habitReminders: { type: mongoose.Schema.Types.Mixed, default: {} },
        notificationPreferences: { type: mongoose.Schema.Types.Mixed, default: {} }
      },
      privacySettings: {
        shareWithCaregiver: { type: Boolean, default: false }
      }
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare candidate password with hashed password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Exclude password from toJSON representation
userSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
