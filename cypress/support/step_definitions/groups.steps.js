import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import {
  generateName,
  verifyTableRow,
  getDetailsByType,
  verifyToastMessage,
  validateTableEntries,
  storeEntityName,
  getLatestEntity,
  getCreatedEntities,
  triggerDeleteForRow,
  confirmAndSubmitDelete,
  parseEntityType,
  applyFilter
} from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';
// Ignore uncaught exceptions globally in this file
Cypress.on('uncaught:exception', (err, runnable) => {
  console.warn('Ignored uncaught exception:', err.message);
  return false;
});

When("user adds a new group", () => {
  const groupName = generateName("Group");
  const policyName = getLatestEntity("policy");

  // Click the Add Group button
  cy.get(OR.buttonSelector)
    .contains("Add Group", { timeout: 10000 })
    .click({ force: true });

  // Verify page header
  cy.get(OR.pageHeader, { timeout: 10000 })
    .should("contain.text", "Add New Group");

  // Enter Group name
  cy.get(OR.inputByTestId("name"), { timeout: 10000 })
    .should("be.visible")
    .clear()
    .type(groupName);

  // Open the Policy dropdown
  cy.get(OR.dropdownTrigger, { timeout: 10000 })
    .first()
    .click({ force: true });

  // Type and select Policy name
  cy.get(OR.inputToDropdown, { timeout: 10000 })
    .should("exist")
    .and("be.visible")
    .and("not.be.disabled")
    .type(policyName);
  // cy.get(OR.spanLabel).contains(fieldValue).click({ force: true });
  // cy.get(OR.textInput, { timeout: 10000 })
  //   .should("exist")
  //   .and("be.visible")
  //   .and("not.be.disabled")
  //   .type(policyName);

  cy.contains(OR.dropdownOption, policyName, { timeout: 10000 })
    .click({ force: true });

  // Click Create
  cy.contains('span', /^Create$/)
    .should("be.visible")
    .parent(OR.buttonSelector)
    .click({ force: true });

  // Verify toast message and store entity
  verifyToastMessage(`The ${groupName} has been created.`);
  storeEntityName("group", groupName);
});

When("custom group configured should be visible", () => {
  const groupName = getLatestEntity("group");
  const policyName = getLatestEntity("policy");
  const tokenName = getLatestEntity("enrollment");

  verifyTableRow(tokenName, policyName, groupName);
});

When("the associated policy should be correctly displayed for the group", () => {
  const groupName = getLatestEntity("group");
  const policyName = getLatestEntity("policy");

  verifyTableRow(groupName, policyName);
});

When("the user deletes the created {string}", (type) => {
  const { apiEndpoint } = getDetailsByType(type);
  const { entityType, subType } = parseEntityType(type);
  const createdNames = getCreatedEntities(entityType, subType);
  cy.intercept("GET", apiEndpoint).as("getTableData");
  Cypress.on("uncaught:exception", () => false);

  if (createdNames.length === 0) {
    throw new Error(`No created names found for type: ${type}`);
  }

  createdNames.forEach((name) => {
    cy.log(`Deleting ${type}: ${name}`);

    triggerDeleteForRow(type, name);
    confirmAndSubmitDelete();

    cy.wait("@getTableData", { timeout: 20000 });

    const normalizedType = entityType.charAt(0).toUpperCase() + entityType.slice(1).toLowerCase();
    verifyToastMessage(`${name} ${normalizedType} successfully deleted.`);

    cy.wait(2000);
    cy.reload();
    cy.get("table", { timeout: 20000 }).should("be.visible");
  });
});

When("the user applies a filter on the {string} {string} using the {string} policy", (status,type, policyType) => {
  let policyName;
  const { apiEndpoint } = getDetailsByType(type);

  // Determine policy name based on policy type
  if (policyType.toLowerCase() === "created") {
    policyName = getLatestEntity("policy");
  } else if (policyType.toLowerCase() === "default") {
    policyName = "Default";
  } else {
    throw new Error(`Unknown policy type: ${policyType}`);
  }

  if (!policyName) {
    throw new Error(`No policy name found for type: ${policyType}`);
  }

  // Intercept API call to wait for filter response
  cy.intercept("GET", apiEndpoint).as("wait");

  applyFilter(status, policyName);
  cy.wait("@wait", { timeout: 15000 });

  cy.get(OR.table, { timeout: 15000 }).should("be.visible");

  cy.get(`${OR.table} tbody tr`, { timeout: 15000 })
    .its("length")
    .should("be.gte", 1);
});

Then("the created {string} should be visible", (type,) => {
  validateTableEntries(type, { shouldExist: true });
});

Then("the created {string} should not be visible in the table", (type) => {
  validateTableEntries(type, { shouldExist: false });
});

Then("the user is navigated to {string} page", (menu) => {
  cy.contains('span', 'Dashboard')
    .closest('div')
    .click({ force: true });

  cy.get(OR.welcomeText, { timeout: 15000 })
    .should('contain.text', `Welcome ${Cypress.env('name')}`);
});

