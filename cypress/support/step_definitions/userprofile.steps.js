import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OR from '../helpers/objectRepository.js';

Then("user enters {string} as {string}", (fieldname, value) => {
  cy.get(OR.inputField(fieldname), { timeout: 10000 })
    .scrollIntoView({ ensureScrollable: true })
    .clear({ force: true })
    .type(value, { force: true, delay: 50 });
});

Then("user selects from the dropdown of {string} as {string}", (fieldname, value) => {

  cy.contains('span', fieldname)
    .siblings(OR.dropdownSiblingDiv)
    .click({ force: true });

  cy.get(OR.dropdownOption, { timeout: 10000 })
    .filter((_, el) => el.innerText.trim() === value)
    .first()
    .scrollIntoView()
    .click({ force: true });
});

Then("user navigates to Dashboard page and verifies user name as {string}", (userName) => {
  cy.contains('span', "Dashboard").should('be.visible').click({ force: true });
  cy.get(OR.welcomeText, { timeout: 15000 })
    .should('have.text', `Welcome ${userName}`);
});

Then("user should see {string} field value as {string}", (field, expectedValue) => {
  const testId = field; // data-testid maps exactly to field name

  cy.get(`[data-testid="${testId}"]`).within(() => {

    // 1️⃣ Verify FIELD LABEL (Name, Country, Time zone, Language...)
    cy.contains("span", field, { matchCase: false })
      .invoke("text")
      .then((text) => {
        const cleanLabel = text.replace("*", "").trim();
        expect(cleanLabel).to.eq(field);
      });

    // 2️⃣ If it's an INPUT FIELD → verify value
    cy.get("input").then(($input) => {
      if ($input.length) {
        cy.wrap($input)
          .invoke("val")
          .should("eq", expectedValue);
        return;
      }
    });

    // 3️⃣ If it's a DROPDOWN FIELD → verify selected value
    cy.contains("span", expectedValue)
      .should("be.visible");
  });
});


