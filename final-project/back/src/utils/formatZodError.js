/**
 * Formats the first Zod validation issue into a concise client-facing message.
 */
function formatZodError(zodError) {
  const firstIssue = zodError?.issues?.[0];
  if (!firstIssue) return "Invalid request data";
  if (firstIssue.path?.length) {
    return `${firstIssue.path.join(".")}: ${firstIssue.message}`;
  }
  return firstIssue.message;
}

module.exports = formatZodError;
