import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OR from '../helpers/objectRepository.js';
import {
  generateName,
  storeEntityName,
  getLatestEntity,
  verifyToastMessage,
} from "../helpers/commonHelpers.js";

Cypress.on("uncaught:exception", (err, runnable) => {
  console.warn("Ignored uncaught exception:", err.message);
  return false;
});

When("user adds a new policy", () => {
  const policyName = generateName("Policy");

  cy.step("Click 'Add Policy' button", () => {
    cy.get(OR.addPolicyButton, { timeout: 10000 })
      .contains("Add Policy")
      .click({ force: true });
  });

  cy.step("Verify 'Add policy' title is visible", () => {
    cy.contains("div", "Add policy", { timeout: 10000 }).should("be.visible");
  });

  cy.step(`Enter policy name: ${policyName}`, () => {
    cy.get(OR.policyNameInput, { timeout: 10000 }).clear().type(policyName);
  });

  cy.step("Click 'Add' to save policy", () => {
    cy.get(OR.addButton, { timeout: 10000 }).should("be.visible").click({ force: true });
  });

  cy.step(`Verify success message for policy: ${policyName}`, () => {
    verifyToastMessage(`The ${policyName} has been created.`);
  });

  cy.step("Check if landed on Welcome page and navigate back if needed", () => {
    cy.get("body").then(($body) => {
      if ($body.find(OR.welcomeText).length > 0) {
        cy.log("Landed on Welcome page, navigating back to Policies...");
        cy.get(OR.mainMenu("Management"), { timeout: 10000 }).click({ force: true });
        cy.get(OR.subMenuContainer, { timeout: 10000 })
          .contains("Policies", { timeout: 10000 })
          .click({ force: true });
      }
    });
  });

  // return last cy.step so Cypress waits for the whole sequence
  return cy.step("Store policy name for later use", () => {
    storeEntityName("policy", policyName);
  });
});

When("user clicks on {string}", (option) => {
  return cy.step(`Click on option: ${option}`, () => {
    cy.get(OR.optionButton(option), { timeout: 10000 }).click({ force: true });
  });
});

When(
  "the user modifies the created policy and adds the previously created policy component of type {string}",
  (componentType) => {
    const policyCompName = getLatestEntity("policy component", componentType);
    const policyName = getLatestEntity("policy");

    cy.step(`Verify page title contains policy: ${policyName}`, () => {
      cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", policyName);
    });

    cy.step(`Click on tab: ${componentType}`, () => {
      cy.get(OR.tabHeader, { timeout: 10000 })
        .contains(componentType)
        .click({ force: true });
    });

    cy.step("Open dropdown to select policy component", () => {
      cy.get(OR.dropdown, { timeout: 10000 }).eq(0).click({ force: true });
    });

    // return last step so Cypress waits for selection to complete
    return cy.step(`Type and select policy component: ${policyCompName}`, () => {
      cy.get(OR.textInput, { timeout: 10000 })
        .should("exist")
        .and("be.visible")
        .and("not.be.disabled")
        .type(policyCompName);

      cy.get("span", { timeout: 10000 })
        .contains(policyCompName)
        .click({ force: true });
    });
  }
);

Then("the updated policy should display the {string} type component", (componentType) => {
  const policyCompName = getLatestEntity("policy component", componentType);
  const policyName = getLatestEntity("policy");

  cy.step("Click 'Components' button", () => {
    cy.get(OR.componentsButton, { timeout: 10000 }).first().click({ force: true });
  });

  cy.step(`Verify page title contains policy: ${policyName}`, () => {
    cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", policyName);
  });

  cy.step(`Click on tab: ${componentType}`, () => {
    cy.get(OR.tabHeader, { timeout: 10000 })
      .contains(componentType)
      .click({ force: true });
  });

  return cy.step(`Verify policy component is displayed: ${policyCompName}`, () => {
    cy.get(OR.componentContainer(componentType.toLowerCase()), { timeout: 10000 })
      .find(OR.selectedLabelSpan)
      .should("be.visible")
      .and("have.text", policyCompName);
  });
});
