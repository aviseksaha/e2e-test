// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
// Custom "step" command for structured logging
Cypress.Commands.add("step", (description, fn) => {
  cy.log(`STEP: ${description}`);
  cy.then(() => fn());
});
// Cypress.Commands.add("apiGet", (url, headers = {}) => {
//     return cy.request({
//         method: "GET",
//         url,
//         headers: {
//             Authorization: `Bearer ${Cypress.env("accessToken")}`,
//             ...headers
//         },
//         failOnStatusCode: false
//     });
// });

// Cypress.Commands.add("apiPost", (url, body, headers = {}) => {
//     return cy.request({
//         method: "POST",
//         url,
//         body,
//         headers: {
//             Authorization: `Bearer ${Cypress.env("accessToken")}`,
//             "Content-Type": "application/json",
//             ...headers
//         },
//         failOnStatusCode: false
//     });
// });
