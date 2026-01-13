import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OR from '../helpers/objectRepository.js';

Cypress.on("uncaught:exception", (err, runnable) => {
  console.warn("Ignored uncaught exception:", err.message);
  return false;
});

Given("login Mambo", () => {
  cy.intercept("GET", "**/dashboard").as("dashboardLoad");

  cy.visit("/", { timeout: 30000 });

  cy.get(OR.emailInput, { timeout: 10000 }).type(Cypress.env("owner_email"));
  cy.get(OR.passwordInput, { timeout: 10000 }).type(Cypress.env("owner_password"));
  cy.get(OR.loginButton, { timeout: 10000 }).click();

  cy.wait("@dashboardLoad", { timeout: 15000 });
  cy.url({ timeout: 15000 }).should("include", "/dashboard");

  cy.get(OR.welcomeText, { timeout: 15000 }).should("contain.text", "Welcome");
});

When("the user is on the {string} page", (path) => {
  const [menu, submenu] = path.split(" > ").map((s) => s.trim());

  // cy.get(OR.mainMenu(menu), { timeout: 10000 }).click({ force: true });
  cy.contains('span', menu).should('be.visible').click({ force: true });

  cy.get(OR.subMenuContainer, { timeout: 10000 })
    .contains(submenu, { timeout: 10000 })
    .click({ force: true });

  // -----------------------------
  // 🔥 NEW: Team Settings override
  // -----------------------------
  const actualScreenTitle =
    submenu === "Policy Components"
      ? "Policy components"
      : submenu === "Settings"
        ? "Team settings"
        : submenu === "Organization"
          ? "Contact info"
          : submenu === "Access Tokens"
          ? "Access tokens"
          : submenu;

  cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", actualScreenTitle);

  const menuSegment = menu.toLowerCase().replace(/\s+/g, "-");
  const expectedPath =
    submenu === "Policy Components"
      ? "components"
      : actualScreenTitle.toLowerCase().replace(/\s+/g, "-");

  // cy.url({ timeout: 15000 }).should("match", new RegExp(/${menuSegment}/${expectedPath}, "i"));
});

