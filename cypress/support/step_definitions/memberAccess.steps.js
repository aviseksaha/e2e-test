import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { verifyToastMessage } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';
Cypress.on('uncaught:exception', (err, runnable) => {
    console.warn('Ignored uncaught exception:', err.message);
    return false;
});
Then("user navigates to {string} page", (pageName) => {
    cy.get(OR.header, { timeout: 10000 }).should("contain.text", pageName);
});

Then("user enters {string} in the {string} field", (text, fieldName) => {
    let dataTestId;
    if (fieldName === "Zero-touch ID") {
        dataTestId = "zeroTouchId";
    } else {
        dataTestId = fieldName.toLowerCase();
    }
    cy.get(OR.inputByTestId(dataTestId), { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(text);
});

Then("user selects {string} from the {string} dropdown", (text, fieldName) => {
    cy.get(OR.dropdownTrigger).eq(0).click({ force: true });
    cy.get(OR.inputToDropdown, { timeout: 10000 })
        .should("exist")
        .and("be.visible")
        .and("not.be.disabled")
        .type(text);
    cy.get(OR.spanLabel).contains(text).click({ force: true });
});

Then("the permissions should include:", (dataTable) => {

    const fieldToTestId = {
        "Team": "permissions.team",
        "Roles": "permissions.roles",
        "Members": "permissions.members",
        "Reports": "permissions.reports",
        "Policies, enrollment tokens and devices":
            "permissions.policiesEnrollmentsAndDevices",
        "Groups": "permissions.groups",
        "Policies": "permissions.policies",
        "Enrollment tokens": "permissions.enrollments",
        "Device commands": "permissions.devices",
        "Device possession": "permissions.devicePossession",
        "Webhooks": "permissions.webhooks",
        "Access tokens": "permissions.accessTokens",
        "Billing": "permissions.billing",
    };

    const multipleDeviceLabels = [
        "Can lock devices",
        "Can reset passwords",
        "Can reboot devices",
        "Can wipe/delete devices",
        "Can remote control devices",
        "Clear app data",
        "Can broadcast messages to devices",
        "Can manage eSIMs",
        "Can run ADB commands remotely",
    ];

    dataTable.hashes().forEach(({ Field, Value }) => {
        const testId = fieldToTestId[Field];

        if (!testId) {
            throw new Error(`❌ Unknown field: ${Field}`);
        }

        // Special case: Device commands → must check checkboxes
        if (Field === "Device commands") {
            multipleDeviceLabels.forEach((label) => {
                cy.contains('span', label, { timeout: 10000 })
                    .parents('[data-testid]')
                    .first()
                    .find('[data-testid="tick-icon"], svg, path')  // update based on your DOM
                    .should('exist');
            });
            return;
        }

        // Normal case: Validate 2nd <span> text
        cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
            .within(() => {

                // Get all spans inside this block
                cy.get('span')
                    .then(($spans) => {
                        const rawLabel = $spans.eq(0).text().trim();
                        const labelText = rawLabel.replace(/:$/, "").trim();
                        const valueText = $spans.eq(2).text().trim();
                        expect(labelText).to.eq(Field.trim());
                        expect(valueText).to.eq(Value.trim());
                    });
            });
    });
});

Then("the new member {string} should be added successfully to the team", (membername) => {
    verifyToastMessage("Member has been added successfully.");

    cy.get(OR.table, { timeout: 15000 }).should("be.visible");
    cy.get(OR.table, { timeout: 10000 }).should("contain.text", membername);
    Cypress.env('name', membername);
});

Then("user checks and completes {string}", (option) => {
    cy.reload();
    cy.contains('span', 'Android Enterprise Organisation ID:')
        .parent()
        .find('span')
        .eq(1)
        .invoke('text')
        .then((text) => text.trim())
        .then((value) => {

            expect(value).to.not.be.empty;

            if (value === "N/A") {

                const headerOption = "Android Enterprise Binding";

                cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
                    .scrollIntoView()
                    .click({ force: true });

                const testId = OR.enterpriseGoogle;

                cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
                    .within(() => {
                        cy.contains('span', "I agree to Managed Google Play Agreement", { timeout: 10000 })
                            .closest('span[tabindex="0"]')
                            .click({ force: true });
                    });
                cy.window().then(win => {
                    cy.stub(win, 'prompt').returns('enterprises/LC03ql1iy4');
                });
                const buttonId = option.toLowerCase();

                cy.get(`button[data-testid^="${buttonId}"]`, { timeout: 10000 })
                    .scrollIntoView()
                    .click({ force: true });
                cy.wait(10000);
                cy.get('.loading-spinner', { timeout: 20000 }).should('not.exist');

                cy.get('button[data-testid^="update team settings"]', { timeout: 10000 })
                    .scrollIntoView()
                    .click({ force: true }, { timeout: 10000 });

            } else {
                cy.log(`Android Enterprise Organisation ID Value is: ${value}`);
            }

        });
});
Then("user should not be able to access {string}", (navigation) => {
    const [menu, submenu] = navigation.split(" > ").map((s) => s.trim());
    cy.contains("span", menu)
        .should("be.visible")
        .click({ force: true });

    // ensure submenu is not even present in DOM
    cy.get(OR.subMenuContainer).should("not.contain", submenu);

});

Then("user should not be able to create {string}", (component) => {

    const addButtonSelector = {
        "Policy Components": OR.addComponent,
        "Policies": OR.addPolicyButton
    };

    const selector = addButtonSelector[component];
    cy.get(selector).should("not.exist");
});
