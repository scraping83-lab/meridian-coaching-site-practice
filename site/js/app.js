// Wire the pricing calculator and the contact form to the pages that have them.

import { monthlyTotal } from "./pricing.js";
import { validateContact } from "./validate.js";

const calculator = document.querySelector("#calculator");
if (calculator) {
  const output = calculator.querySelector("#total");
  const update = () => {
    const plan = calculator.querySelector('[name="plan"]').value;
    const billing = calculator.querySelector('[name="billing"]:checked').value;
    const addons = Array.from(
      calculator.querySelectorAll('[name="addons"]:checked'),
    ).map((input) => input.value);
    output.textContent = `Total: $${monthlyTotal(plan, billing, addons).toFixed(2)} per month`;
  };
  calculator.addEventListener("change", update);
  calculator.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });
  update();
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    const data = {
      name: contactForm.querySelector('[name="name"]').value,
      email: contactForm.querySelector('[name="email"]').value,
      message: contactForm.querySelector('[name="message"]').value,
    };
    const errors = validateContact(data);
    Object.keys(errors).forEach((field) => {
      const slot = contactForm.querySelector(`[data-error-for="${field}"]`);
      if (slot) {
        slot.textContent = errors[field];
      }
    });
    if (Object.keys(errors).length > 0) {
      event.preventDefault();
    }
  });
}
