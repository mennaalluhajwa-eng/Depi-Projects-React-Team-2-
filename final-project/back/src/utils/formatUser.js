/**
 * Formats a Mongoose User document into the public user shape expected by the Frontend.
 */
function formatUser(userDoc) {
  const safe = typeof userDoc.toJSON === "function" ? userDoc.toJSON() : userDoc;
  return {
    id: String(safe.id || safe._id),
    name: safe.name,
    email: safe.email,
    preferences: safe.preferences,
  };
}

module.exports = formatUser;
