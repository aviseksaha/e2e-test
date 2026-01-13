import { generateRandomSSID, generatePassword } from "./commonHelpers.js";
import OR from '../helpers/objectRepository.js';
import { verifyToastMessage, } from "../helpers/commonHelpers.js";

export function fillEnrollmentForm(fields) {
  if (fields.tokenName) {
    cy.get('div[data-testid="name"]', { timeout: 10000 })
      .find('input[type="text"]')
      .should('be.visible')
      .clear({ force: true })
      .type(fields.tokenName, { force: true });
  }

  if (fields.policy) {
    selectDropdownValue(fields.policy, "Policy");
  }

  if (fields.group) {
    selectDropdownValue(fields.group, "Group");
  }

  if (fields.provisioningLocale) {
    cy.get('div[data-testid="locale"]', { timeout: 10000 })
      .find('span[class*="_selectedLabel_"]')
      .click({ force: true });

    cy.contains('span', fields.provisioningLocale, { timeout: 10000 })
      .click({ force: true });
  }

  if (fields.wifiNW) {
    const wifiOptions = fields.wifiNW.split("/").map(opt => opt.trim());
    cy.contains('span', 'Network').siblings('div').click({ force: true }, { timeout: 10000 });
    cy.contains('span', 'Set custom network').parent('div').click({ force: true }, { timeout: 10000 });
    wifiOptions.forEach(option => {
      if (option === "Auto-connect") {
        cy.get('div[class*="_checkbox_"]').contains("Auto-connect").click({ force: true });
      }
      if (option !== "Auto-connect") {
        cy.contains('span', "Security type").siblings('div').click({ force: true });
        cy.contains('span', option).parent('div').click({ force: true });
      }
    });
    const randomSSID = generateRandomSSID();
    cy.get('input[placeholder="SSID"]').clear().type(randomSSID);
    Cypress.env("createdSSID", randomSSID);

    const randomPassword = generatePassword();
    cy.get('input[placeholder="Secure password"]').clear().type(randomPassword);
    Cypress.env("createdPassword", randomPassword);

  }

  if (fields.personalUsage) {
    cy.get('span').contains("Default").click({ force: true });
    cy.get('span').contains(fields.personalUsage).click({ force: true });
  }

  if (fields.checkBoxOption) {
    const selectedOptions = fields.checkBoxOption
      ? fields.checkBoxOption.split(/[,/]/).map(opt => opt.trim())   // split by comma or /
      : [];
    selectedOptions.forEach(option => {
      const optionMap = {
        "Preserve system apps": OR.preserveSystemApps,
        "One-time use": OR.oneTimeUse,
        "Use mobile data for enrollment": OR.allowMobileDataForEnrollment,
        "Set an expiration for the token": OR.setExpiration
      };

      const testId = optionMap[option];
      if (!testId) {
        throw new Error(`No data-testid mapping found for checkbox option: ${option}`);
      }
      cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
        .scrollIntoView()
        .should('exist')
        .within(() => {
          cy.contains('span', option, { timeout: 10000 })
            .scrollIntoView()
            .should('exist')
            .closest('span[tabindex="0"]')
            .click({ force: true });
        });
    });
    // cy.get('div[class="_checkbox_1t50p_48"]').contains(fields.checkBoxOption).click({ force: true });
  }

  cy.get('button[data-testid="create-undefined-undefined"]').click();
  verifyToastMessage(`The ${fields.tokenName} has been created.`);
}


function selectDropdownValue(fieldValue, type) {
  cy.get('div[data-testid="groupOrPolicy"]', { timeout: 10000 })
    .find('div[class*="_radioItem_"]')
    .contains(type)
    .scrollIntoView()
    .click({ force: true });
  cy.get(OR.dropdownTrigger).eq(0).click({ force: true });
  cy.get(OR.inputToDropdown, { timeout: 10000 })
    .should("exist")
    .and("be.visible")
    .and("not.be.disabled")
    .type(fieldValue);
  cy.get(OR.spanLabel).contains(fieldValue).click({ force: true });
}

export function validateTokenDetails(token, fields) {
  cy.get('table')
    .contains("td", token)
    .parent("tr")
    .then(($row) => {
      cy.wrap($row).find('svg[data-icon="angle-down"]').click({ force: true });
      cy.wrap($row)
        .next("tr")
        .find('div[class*="_expand_"]')
        .within(() => {
          if (fields.wifiNW) {
            const wifiOptions = fields.wifiNW.split("/").map(opt => opt.trim());
            const ssid = Cypress.env("createdSSID");

            cy.contains('span', 'SSID:')
              .siblings('span')
              .should('contain.text', ssid);
            const expectedSecurity = wifiOptions[1];
            cy.contains('span', 'Security type:')
              .siblings('span')
              .invoke('text')
              .then(actualText => {
                const actual = actualText.trim().toLowerCase();
                const expected = expectedSecurity.trim().toLowerCase();
                expect(
                  actual.includes(expected) || expected.includes(actual),
                  `Expected security type to contain "${expected}", but got "${actual}"`
                ).to.be.true;
              });
          } else {
            cy.contains('span', 'Wi-Fi network:')
              .siblings('span')
              .should('have.text', 'No network set');
          }
          if (fields.provisioningLocale) {
            cy.contains('span', 'Provisioning locale:')
              .siblings('span')
              .should('have.text', fields.provisioningLocale);
          }
          if (fields.personalUsage) {
            cy.contains('span', 'Personal Usage:')
              .siblings('span')
              .should('have.text', fields.personalUsage);
          } else {
            cy.contains('span', 'Personal Usage:')
              .siblings('span')
              .should('have.text', "Default");
          }

          const selectedOptions = fields.checkBoxOption
            ? fields.checkBoxOption.split(/[,/]/).map(opt => opt.trim())
            : [];

          const checkboxLabels = [
            "One-time use",
            "Use mobile data for enrollment",
            "Preserve system apps"
          ];

          checkboxLabels.forEach(option => {
            cy.contains('span', option)
              .prev('span')
              .should($icon => {
                const classes = $icon.attr("class");

                if (selectedOptions.includes(option)) {
                  expect(classes).to.include("_icon-Enabled");
                } else {
                  expect(classes).to.include("_icon-Disabled");
                }
              });
          });
        });
    });
}

