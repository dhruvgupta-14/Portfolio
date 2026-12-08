// Pure helpers for the contact form: build an email draft and the links
// that open it in Gmail / Outlook / the default mail app.

export const MAX_MESSAGE = 2000;
export const MAX_NAME = 80;

export function buildDraft({ name = "", message = "" } = {}) {
  const n = name.trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
  const m = message.trim().slice(0, MAX_MESSAGE);
  return {
    subject: `Portfolio: hello from ${n || "a visitor"}`,
    body: n ? `${m}\n\n- ${n}` : m,
  };
}

const q = encodeURIComponent;

export const gmailUrl = (to, d) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${q(to)}&su=${q(d.subject)}&body=${q(d.body)}`;

export const outlookUrl = (to, d) =>
  `https://outlook.office.com/mail/deeplink/compose?to=${q(to)}&subject=${q(d.subject)}&body=${q(d.body)}`;

// RFC 6068: line breaks in mailto bodies should be CRLF
export const mailtoUrl = (to, d) =>
  `mailto:${to}?subject=${q(d.subject)}&body=${q(d.body.replace(/\r?\n/g, "\r\n"))}`;

export const plainText = (to, d) => `To: ${to}\nSubject: ${d.subject}\n\n${d.body}`;
