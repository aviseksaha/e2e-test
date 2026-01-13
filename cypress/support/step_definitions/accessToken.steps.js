import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OR from '../helpers/objectRepository.js';
import { storeEntityName, selectDropdown } from "../helpers/commonHelpers.js";

When("the user creates the token with the following:", (dataTable) => {
    const fields = dataTable.rowsHash();
    Cypress.env("lastRoleConfig", fields);

    cy.get(OR.inputField("name"), { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear({ force: true })
        .type(fields.Name, { force: true, delay: 50 });
    storeEntityName("Token", fields.Name);

    const fieldOrder = [
        "Expiration date",
        "Team",
        "Roles",
        "Reports",
        "Policies, enrollment tokens and devices",
        "Groups",
        "Policies",
        "Enrollment tokens",
        "Device possession",
        "Webhooks",
        "Access tokens",
        "Billing",
        "Device commands" // handled separately
    ];
    const fieldToTestId = {
        "Team": "permissions.team",
        "Roles": "permissions.roles",
        "Expiration date": "expirationDate",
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
    fieldOrder.forEach((fieldName, index) => {
        const value = fields[fieldName];
        if (!value) return; // ✅ skip if not given in DataTable
        const testId = fieldToTestId[fieldName];
        if (fieldName === "Device commands") {
            if (value === "Select all checkboxes") {
                cy.get(`div[data-testid="${testId}"]`)
                    .find('div[class^="_checkboxGroup_"]')
                    .find('span[tabindex="0"]')
                    .each(($el) => {
                        cy.wrap($el).click({ force: true });
                    });
            }
            return;
        }
        if (fieldName === "Expiration date") {
            if (value === "next day date") {
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                const today = new Date();
                today.setDate(today.getDate() + 1);  // next day

                const month = monthNames[today.getMonth()];
                const day = today.getDate();
                const year = today.getFullYear().toString().slice(-2); // last 2 digits

                const formattedDate = `${month} ${day}, ${year}`;

                cy.log("Setting Expiration Date → " + formattedDate);
                cy.get('div[data-testid="expirationDate"] input')
                    .clear({ force: true })
                    .type(formattedDate, { force: true });
            }
            return;
        }
        selectDropdown(fieldName, value, testId);
    });
});

When("the user calls POST API to create a policy:", (dataTable) => {
    const { URL, Payload } = dataTable.rowsHash();
    const body = JSON.parse(Payload);

    cy.apiPost(URL, body).then((response) => {
        cy.wrap(response).as("postPolicyResponse");

        // Save for future GET validation
        if (response.body?.id) cy.wrap(response.body.id).as("createdPolicyId");
        if (body.displayName) cy.wrap(body.displayName).as("createdPolicyName");
    });
});


Then("the response should include {string}: {string}", (field, expectedValue) => {
    cy.get("@getApiResponse").then((resp) => {
        expect(resp.status).to.eq(200); // ensure success
        expect(JSON.stringify(resp.body)).to.include(`"${field}":"${expectedValue}"`);
    });
});
