import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { selectDropdown, storeEntityName, getLatestEntity, verifyField, verifyToastMessage, confirmAndSubmitDelete, isSelected, handleRoleConfiguration } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';

Cypress.on('uncaught:exception', (err, runnable) => {
    console.warn('Ignored uncaught exception:', err.message);
    return false;
});

When("the user configures the role with the following:", (dataTable) => {
    const fields = dataTable.rowsHash();
    handleRoleConfiguration(fields, false); // normal create mode
});

Then("the user {string} the role successfully", (type) => {
    verifyToastMessage(`Role has been ${type} successfully.`);
});

Then("user views the configured values for the created role", () => {
    const role = getLatestEntity("role");
    const fields = Cypress.env("lastRoleConfig");
    cy.log("Loaded fields:", JSON.stringify(fields));

    cy.get("table", { timeout: 1000 })
        .contains("tr", role)
        .within(() => {
            cy.get(`button[title="View"]`).click({ force: true });
        });
    const fieldToTestId = {
        "Name": "name",
        "Team": "permissions.team",
        "Roles": "permissions.roles",
        "Members": "permissions.members",
        "Reports": "permissions.reports",
        "Policies, enrollment tokens and devices": "permissions.policiesEnrollmentsAndDevices",
        "Groups": "permissions.groups",
        "Policies": "permissions.policies",
        "Enrollment tokens": "permissions.enrollments",
        "Device possession": "permissions.devicePossession",
        "Webhooks": "permissions.webhooks",
        "Access tokens": "permissions.accessTokens",
        "Billing": "permissions.billing",
        "Device commands": "permissions.devices"
    };
    cy.wait(5000);
    // Loop through only the fields present in DataTable
    Object.entries(fields).forEach(([key, label]) => {
        const testId = fieldToTestId[key];
        const value = fields[key];
        if (!testId) {
            cy.log(`Skipping unknown field: "${key}"`);
            return;
        }
        cy.log(`Verifying field: "${key}" with testId: "${testId}" and value: "${value}"`);

        if (key === "Device commands") {
            const deviceValue = fields.DeviceCommands?.trim().toLowerCase();
            cy.log(`Device commands value: "${deviceValue}"`);

            if (deviceValue === "select all checkboxes") {
                cy.get('[data-testid="permissions.devices"] svg.fa-check')
                    .should("have.length.greaterThan", 0)
                    .then(($el) => {
                        cy.log("Checkmarks found for 'select all checkboxes':", $el.length);
                    });

                cy.get('[data-testid="permissions.devices"] svg.fa-xmark')
                    .should("have.length", 0)
                    .then(() => {
                        cy.log("No xmarks found for 'select all checkboxes'");
                    });

            } else if (deviceValue === "uncheck all checkboxes") {
                cy.get('[data-testid="permissions.devices"] svg.fa-check')
                    .should("have.length", 0)
                    .then(() => {
                        cy.log("No checkmarks found for 'uncheck all checkboxes'");
                    });

                cy.get('[data-testid="permissions.devices"] svg.fa-xmark')
                    .should("have.length.greaterThan", 0)
                    .then(($el) => {
                        cy.log("Xmarks found for 'uncheck all checkboxes':", $el.length);
                    });
            }
            return;
        }

        if (value) {
            verifyField(testId, key, value);
            cy.log(`verifyField called for ${key}`);
        }
    });

});

Then("the user modifies the role with the following:", (dataTable) => {
    const role = getLatestEntity("role");
    const fields = dataTable.rowsHash();

    // Click edit on correct row
    cy.get("table", { timeout: 10000 })
        .contains("tr", role)
        .within(() => {
            cy.get(`button[title="Edit"]`).click({ force: true });
        });

    handleRoleConfiguration(fields, true); // modify mode
});

Then("user {string} on Select All checkboxes", (action) => {

    cy.get('table thead th').eq(0).find('span[tabindex="0"]').then($el => {

        const isChecked = $el.find('._checked_ol2io_69').length > 0;

        cy.log(`Current Select All state → ${isChecked ? "CHECKED" : "UNCHECKED"}`);
        cy.log(`Requested Action       → ${action}`);

        if (action === "selects" && !isChecked) {
            cy.wrap($el).click({ force: true });
            cy.log("✔ Checkbox toggled → SELECTED");
        }
        else if (action === "unselects" && isChecked) {
            cy.wrap($el).click({ force: true });
            cy.log("✔ Checkbox toggled → UNSELECTED");
        }
        else {
            cy.log("ℹ No toggle performed — state already expected");
        }
    });
});

Then("all roles should be selected except Owner", () => {
    // Wait until at least 1 row is present
    cy.get("tbody tr").should("have.length.greaterThan", 0);

    // Use .each with Cypress commands inside
    cy.get("tbody tr").each(($_, index) => {
        cy.get("tbody tr")        // Re-query the row to avoid stale element
            .eq(index)
            .within(() => {
                // Get the role name
                cy.get("td").eq(1).invoke("text").then((role) => {
                    // Get the checkbox span
                    cy.get("td").eq(0)
                        .find("span[class*='_icon-Checkbox']")
                        .invoke("attr", "class")
                        .then((className) => {
                            const selected = className.includes("_checked_");
                            if (role.trim() === "Owner") {
                                expect(selected, "Owner must remain unselected").to.be.false;
                            } else {
                                expect(selected, `${role.trim()} must be selected`).to.be.true;
                            }
                        });
                });
            });
    });
});



Then("all roles should be unselected including Owner", () => {
    cy.get("tbody tr").each(($row) => {
        const selected = isSelected($row);
        expect(selected, "Role must be unselected").to.be.false;
    });
});


Then("the user deletes the selected roles", () => {
    cy.contains('span', /Selections$/i)
        .closest('div')
        .find('button[title="Delete"]')
        .click();
    confirmAndSubmitDelete();

    verifyToastMessage("Roles successfully deleted.");
    cy.reload();
    cy.get("table", { timeout: 20000 }).should("be.visible");
});

Then("all the roles should be removed from the current page except Owner", () => {
    // Wait until at least 1 row is present
    cy.get("tbody tr").should("have.length.greaterThan", 0);

    // Iterate over all rows
    cy.get("tbody tr").each((_, index) => {
        // Re-query the row to avoid stale element issues
        cy.get("tbody tr").eq(index).within(() => {
            // Get the role title from the second td
            cy.get("td").eq(1).invoke("text").then((roleTitle) => {
                expect(roleTitle.trim(), "Only Owner should remain").to.eq("Owner");
            });
            cy.get("td").eq(0)
                .find('span[class*="_icon-Checkbox"]')
                .invoke("attr", "class")
                .then((classes) => {
                    expect(classes.includes("_unchecked_")).to.be.true;
                });
        });
    });
});



