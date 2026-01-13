import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { fillEnrollmentForm, validateTokenDetails } from "../helpers/enrollmentHelpers";
import { getLatestEntity, storeEntityName, parseEntityType } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';

let createdTokens = [];
Cypress.on('uncaught:exception', (err, runnable) => {
  console.warn('Ignored uncaught exception:', err.message);
  return false;
});

When("the user is on the Create Enrollments Token page", () => {
  cy.get(`${OR.buttonSelector}[data-testid^="actions-"]`, { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', 'Actions')
    .click({ force: true });

  cy.get(`${OR.buttonSelector}[data-testid^="through token-"]`, { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', 'Through token')
    .click({ force: true });
  // cy.get(`${OR.buttonSelector}[data-testid^="create token-"]`, { timeout: 10000 })
  //   .should('be.visible')
  //   .and('contain.text', 'Create token')
  //   .click({ force: true });

  cy.get(OR.pageHeader, { timeout: 10000 })
    .should("contain.text", "Create Enrollment Token");
});

When("the user fills in the required fields and clicks Create", (dataTable) => {
  const fields = (dataTable && typeof dataTable.rowsHash === "function")
    ? dataTable.rowsHash()
    : {};

  const generatedTokenName = `Token_${Date.now()}`;
  fields.tokenName = generatedTokenName;
  storeEntityName("enrollment", generatedTokenName);
  // Cypress.env("TokenName", generatedTokenName);
  Cypress.env(generatedTokenName, fields);

  createdTokens.push(fields.tokenName);

  const policyOrGroup = fields.policyOrGroup ? fields.policyOrGroup.toLowerCase() : "";
  const { entityType, subType } = parseEntityType(policyOrGroup);
  const latestEntity = getLatestEntity(entityType, subType);
  cy.log(`Checking for ${entityType}${subType ? " - " + subType : ""}: ${latestEntity}`);
  if (policyOrGroup === "policy") {
    // const policies = getLatestEntity("policy");
    if (latestEntity.length === 0) throw new Error("No policy available to link enrollment");
    fields.policy = latestEntity; // latest created policy
  } else if (policyOrGroup === "group") {
    // const groups = getLatestEntity("group");
    if (latestEntity.length === 0) throw new Error("No group available to link enrollment");
    fields.group = latestEntity; // latest created group
  }

  fillEnrollmentForm(fields);
});

Then(
  "a new enrollment token should be created and the user should be navigated back to the Enrollments page",
  () => {
    cy.get("body").then(($body) => {
      if ($body.find(OR.welcomeText).length > 0) {
        cy.log("⚠️ Landed on Welcome page, navigating back to Enrollment Tokens...");
        cy.get(OR.mainMenu("Management"), { timeout: 10000 }).click({ force: true });
        cy.get(OR.subMenuContainer, { timeout: 10000 })
          .contains("Enrollment", { timeout: 10000 })
          .click({ force: true });
      }
    });

    cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", "Enrollment Tokens");
    cy.url({ timeout: 10000 }).should("include", "/management/enrollments");
  }
);

When("the user creates new enrollments:", (dataTable) => {
  const tokens = dataTable.hashes();

  tokens.forEach((fields) => {
    // Click Actions
    cy.get(OR.spanLabel, { timeout: 10000 })
      .contains("Actions")
      .click({ force: true });

    // Click Through token
    cy.get(OR.spanLabel, { timeout: 10000 })
      .contains("Through token")
      .click({ force: true });

    // Verify Create Enrollment Token page
    cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", "Create Enrollment Token");

    // Generate token name if not provided
    const generatedTokenName = fields.tokenName || `Token_${Date.now()}`;
    fields.tokenName = generatedTokenName;

    storeEntityName("enrollment", generatedTokenName);
    createdTokens.push(fields.tokenName);
    Cypress.env(fields.tokenName, fields);

    // Identify policy or group linkage
    const policyOrGroup = fields.policyOrGroup ? fields.policyOrGroup.toLowerCase() : "";
    const { entityType, subType } = parseEntityType(policyOrGroup);
    const latestEntity = getLatestEntity(entityType, subType);

    cy.log(`Checking for ${entityType}${subType ? " - " + subType : ""}: ${latestEntity}`);

    if (policyOrGroup === "policy") {
      if (latestEntity.length === 0) throw new Error("No policy available to link enrollment");
      fields.policy = latestEntity[latestEntity.length - 1];
    } else if (policyOrGroup === "group") {
      if (latestEntity.length === 0) throw new Error("No group available to link enrollment");
      fields.group = latestEntity[latestEntity.length - 1];
    }

    // Fill the form
    fillEnrollmentForm(fields);
  });
});

Then("the user views the list of enrollment token created", () => {
  cy.get(OR.table, { timeout: 15000 })
    .should("contain.text", getLatestEntity("enrollment"));
});

Then("the user should be able to view the token details in token preview", () => {
  // cy.wrap(createdTokens).each((token) => {
  const fields = Cypress.env(getLatestEntity("enrollment"));
  validateTokenDetails(getLatestEntity("enrollment"), fields);
  // });
});

When("the user is on the Zero-touch enrollment configuration page", () => {
  cy.get(`${OR.buttonSelector}[data-testid^="actions-"]`, { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', 'Actions')
    .click({ force: true });

  cy.get(`${OR.buttonSelector}[data-testid^="through zero-touch"]`, { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', 'Through zero-touch')
    .click({ force: true });
  
  cy.get(OR.pageHeader, { timeout: 10000 })
    .should("contain.text", "Zero-touch enrollment configuration");
});