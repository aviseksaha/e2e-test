import { Before, After} from "@badeball/cypress-cucumber-preprocessor";

Before(() => {
  // Clear all Cypress.env variables before every scenario
  Cypress.env({});
  cy.log(`Effective pageLoadTimeout: ${Cypress.config('pageLoadTimeout')}`);
});

Before(() => {
  Cypress.env("CreatedEntities", {}); // reset before each scenario
});

After(() => {
  Cypress.env("CreatedEntities", {}); // optional extra safety
});
