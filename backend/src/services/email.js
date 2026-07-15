import { sendEmail } from '../utils/email.js';
import { logger } from '../utils/logger.js';

export class EmailService {
  /**
   * Event 1 — Owner receives an email when:
   *   - compatibility score > 80 AND
   *   - a tenant expresses interest in their listing.
   *
   * @param {Object} p
   * @param {string} p.ownerEmail
   * @param {string} p.ownerName
   * @param {string} p.tenantName
   * @param {string} p.listingTitle
   * @param {number} p.score        - compatibility score (> 80)
   * @param {string} [p.listingUrl] - optional deep link
   */
  async notifyOwnerHighMatchInterest({
    ownerEmail,
    ownerName,
    tenantName,
    listingTitle,
    score,
    listingUrl,
  }) {
    const subject = `New high‑match interest on "${listingTitle}"`;
    const text = [
      `Hi ${ownerName || 'Owner'},`,
      ``,
      `${tenantName || 'A tenant'} just expressed interest in your listing "${listingTitle}".`,
      `Compatibility score: ${score}/100 — a strong match!`,
      listingUrl ? `\nView it here: ${listingUrl}` : ``,
      ``, `— RentMate AI`,
    ].join('\n');

    return sendEmail({ to: ownerEmail, subject, text });
  }

  /**
   * Event 2 — Tenant receives an email when the owner accepts their interest.
   *
   * @param {Object} p
   * @param {string} p.tenantEmail
   * @param {string} p.tenantName
   * @param {string} p.ownerName
   * @param {string} p.listingTitle
   * @param {string} [p.chatUrl] - optional deep link to the opened chat
   */
  async notifyTenantInterestAccepted({
    tenantEmail,
    tenantName,
    ownerName,
    listingTitle,
    chatUrl,
  }) {
    const subject = `Your interest in "${listingTitle}" was accepted 🎉`;
    const text = [
      `Hi ${tenantName || 'Tenant'},`,
      ``,
      `Great news! ${ownerName || 'The owner'} accepted your interest in "${listingTitle}".`,
      `You can now chat directly to arrange a visit.`,
      chatUrl ? `\nOpen the conversation: ${chatUrl}` : ``,
      ``, `— RentMate AI`,
    ].join('\n');

    return sendEmail({ to: tenantEmail, subject, text });
  }

  /**
   * Event 3 — Tenant receives an email when the owner rejects their interest.
   *
   * @param {Object} p
   * @param {string} p.tenantEmail
   * @param {string} p.tenantName
   * @param {string} p.ownerName
   * @param {string} p.listingTitle
   */
  async notifyTenantInterestDeclined({
    tenantEmail,
    tenantName,
    ownerName,
    listingTitle,
  }) {
    const subject = `Update on your interest in "${listingTitle}"`;
    const text = [
      `Hi ${tenantName || 'Tenant'},`,
      ``,
      `Unfortunately ${ownerName || 'the owner'} declined your interest in "${listingTitle}".`,
      `Don't worry — there are plenty of other great places on RentMate.`,
      ``, `— RentMate AI`,
    ].join('\n');

    return sendEmail({ to: tenantEmail, subject, text });
  }
}

export const emailService = new EmailService();
