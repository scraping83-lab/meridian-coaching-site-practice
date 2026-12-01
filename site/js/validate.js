// Contact form validation for Meridian Coaching. Pure functions, no DOM access.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  nameMin: 2,
  messageMin: 20,
};

/**
 * Validate a contact message. Returns an object whose keys are the fields with
 * errors and whose values explain the problem. An empty object means valid.
 */
export function validateContact({ name = "", email = "", message = "" } = {}) {
  const errors = {};

  if (name.trim().length < LIMITS.nameMin) {
    errors.name = "Please enter your name.";
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (message.trim().length < LIMITS.messageMin) {
    errors.message = `Please tell us a little more (at least ${LIMITS.messageMin} characters).`;
  }

  return errors;
}
