export function isOwnerEmailAllowed(email, configuredEmails) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const ownerEmails = String(configuredEmails || '')
    .split(',')
    .map((ownerEmail) => ownerEmail.trim().toLowerCase())
    .filter(Boolean);

  return normalizedEmail !== '' && ownerEmails.length > 0 && ownerEmails.includes(normalizedEmail);
}
