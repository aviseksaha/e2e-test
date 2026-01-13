import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { verifyToastMessage, checkEmailAndVisitLink, login } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';
Cypress.on('uncaught:exception', (err, runnable) => {
    console.warn('Ignored uncaught exception:', err.message);
    return false;
});
When("user enters {string} email", (userAccount) => {
    const accountKey = userAccount.toLowerCase();
    const email = Cypress.env(`${accountKey}_email`);
    cy.get('div[data-testid="email"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(email, { force: true });
});

When("the user selects {string}", (option) => {
    cy.get('[data-testid="isPasswordLess"]', { timeout: 10000 })
        .within(() => {
            cy.contains('span', option, { timeout: 10000 })
                .should('be.visible')
                .closest('span[tabindex="0"]')
                .click({ force: true });
        });

});

When("clicks on {string} button", (option) => {
    const buttonId = option.toLowerCase();
    cy.get(`button[data-testid^="${buttonId}"]`, { timeout: 10000 })
        .scrollIntoView()
        // .should('be.visible')
        .click({ force: true }, { timeout: 10000 });
});

Then("a notification should appear saying {string}", (notification) => {
    verifyToastMessage(notification);
});

Then("the user should be redirected to the {string} Team Dashboard", (account) => {
    cy.get(OR.welcomeText, { timeout: 15000 })
        .should('contain.text', `Welcome ${Cypress.env(`${account}_name`)}`);
});

Then("the user should receive an email with the subject {string} and click on {string} link", (expectedSubject, emailLink) => {
    checkEmailAndVisitLink(expectedSubject, emailLink);
    if (expectedSubject === "Remove account password") {
        cy.contains("button", /^Clear password$/i, { timeout: 60000 })
            .should("be.visible")
            .click({ force: true });
        cy.contains("span", "Your password has been removed but you are still able to log via passwordless login.", { timeout: 20000 })
            .should("be.visible")
            .then(() => {
                cy.log("🎉 Email verified");
            });
    }
});

Then("user changes the old password of {string} with {string}", (userAccountOld, userAccountNew) => {
    const accountKeyOld = userAccountOld.toLowerCase();
    const oldPassword = Cypress.env(`${accountKeyOld}_password`);
    const accountKeyNew = userAccountNew.toLowerCase();
    const newPassword = Cypress.env(`${accountKeyNew}_password`);
    cy.get('div[data-testid="oldPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(oldPassword, { force: true }, { timeout: 10000 });
    cy.get('div[data-testid="newPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(newPassword, { force: true }, { timeout: 10000 });
    cy.get('div[data-testid="conformationPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(newPassword, { force: true }, { timeout: 10000 });
    cy.get('button[data-testid^="change password"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain.text', "Change password")
        .click({ force: true }, { timeout: 10000 });

    Cypress.env("password", newPassword);

    verifyToastMessage("Your password has been changed successfully.");
});

When("user unable to login with old credential of {string}", (userAccount) => {
    login(userAccount);
    cy.contains(/sign in to your account/i, { timeout: 15000 }).should("be.visible");
    verifyToastMessage("We couldn't log you in, your credentials are invalid.");

});

When("user clicks on link {string}", (option) => {
    cy.contains('span', option)
        .should('be.visible')
        .click({ force: true });
});

When("the {string} page should open", (actualScreenTitle) => {
    cy.get(OR.pageHeader, { timeout: 10000 }).should("contain.text", actualScreenTitle);
});

Then("a message should appear saying {string}", (text) => {
    cy.contains('span', text)
        .should('be.visible');
});

Then("user resets password for {string}", (userAccount) => {
    const password = Cypress.env(`${userAccount}_reset_password`);
    Cypress.env(`${userAccount}_password`, password);
    cy.get('div[data-testid="password"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(password, { force: true }, { timeout: 10000 });
    cy.get('div[data-testid="password2"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(password, { force: true }, { timeout: 10000 });
    cy.get('button[data-testid^="update password"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain.text', "Update password")
        .click({ force: true }, { timeout: 10000 });

    Cypress.env("password", Cypress.env("owner_password"));
    // verifyToastMessage("Your password has been changed successfully.");
});

Then("the user clicks on Clear Password", () => {
    cy.get('button[data-testid^="clear password"]', { timeout: 10000 })
        .and('contain.text', "Clear password")
        .click({ force: true }, { timeout: 10000 });
});

Then("user sets a new password of {string}", (userAccountNew) => {
    const accountKeyNew = userAccountNew.toLowerCase();
    const newPassword = Cypress.env(`${accountKeyNew}_password`);
    cy.get('div[data-testid="newPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(newPassword, { force: true }, { timeout: 10000 });
    cy.get('div[data-testid="conformationPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(newPassword, { force: true }, { timeout: 10000 });
    cy.get('button[data-testid^="change password"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain.text', "Change password")
        .click({ force: true }, { timeout: 10000 });

    Cypress.env("password", newPassword);

    verifyToastMessage("Your password has been changed successfully.");
});