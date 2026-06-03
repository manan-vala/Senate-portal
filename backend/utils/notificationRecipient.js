import mongoose from 'mongoose';

/** Resolve a MongoDB user id from auth payload or mock headers. */
export const resolveRecipientId = (user) => {
  if (!user) return null;
  const raw = user._id ?? user.id;
  if (raw == null || raw === '') return null;
  const str = String(raw).trim();
  if (!mongoose.Types.ObjectId.isValid(str)) return null;
  return new mongoose.Types.ObjectId(str);
};

export const hasValidRecipientId = (user) => Boolean(resolveRecipientId(user));
