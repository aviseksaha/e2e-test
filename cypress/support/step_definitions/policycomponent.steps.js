import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import {
    generatePolicyComponentName,
    getDetailsByType,
    storeEntityName,
    getLatestEntity,
    parseEntityType,
    setRangeValue,
    selectDropdown,
    verifyToastMessage
} from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';

// Ignore uncaught exceptions globally in this file
Cypress.on("uncaught:exception", (err) => {
    console.warn("Ignored uncaught exception:", err.message);
    return false;
});

When("user creates a policy component with {string} type", (type) => {
    const policyCompName = generatePolicyComponentName(type);
    cy.log(`Creating policy component of type: ${type}`);

    cy.get(OR.addComponent, { timeout: 10000 })
        .should("be.visible")
        .click({ force: true });

    cy.contains('div', OR.addPolicyComponentText, { timeout: 10000 })
        .should('be.visible');

    cy.get(OR.inputByTestId("name"), { timeout: 10000 })
        .should("be.visible")
        .clear()
        .type(policyCompName);

    cy.get(OR.policyComponentTypeDropdown, { timeout: 10000 })
        .find(OR.dropdownTrigger)
        .should('be.visible')
        .scrollIntoView()
        .click({ force: true });

    cy.get(OR.dropdownOptions, { timeout: 10000 })
        .should("be.visible");

    cy.get(OR.dropdownOptionLabel, { timeout: 10000 })
        .contains(type)
        .click({ force: true });

    cy.get(OR.addButton, { timeout: 10000 })
        .should("be.visible")
        .click({ force: true });

    verifyToastMessage(`The ${policyCompName} has been created.`);

    cy.get("body").then(($body) => {
        if ($body.find(OR.welcomeText).length > 0) {
            cy.log("Landed on Welcome page, navigating back to Enrollment Tokens...");
            cy.get(OR.managementMenu, { timeout: 10000 }).click({ force: true });
            cy.get(OR.subMenuItems, { timeout: 10000 })
                .contains("Policy Components", { timeout: 10000 })
                .click({ force: true });
        }
    });

    storeEntityName("policy component", policyCompName, type);
    Cypress.env("ComponentType", type);

    cy.log(`✅ Stored policy component: ${policyCompName}`);
});

Then("custom configured {string} should {string} visible in {string} page", (type, visibility, pageName) => {
    const { entityType, subType } = parseEntityType(type);
    const latestEntity = getLatestEntity(entityType, subType);
    cy.log(`Checking for ${entityType}${subType ? " - " + subType : ""}: ${latestEntity}`);

    cy.get(OR.table, { timeout: 15000 }).should("be.visible");

    if (visibility === "not be") {
        cy.get(OR.table, { timeout: 10000 }).should("not.contain.text", latestEntity);
    } else {
        cy.get(OR.table, { timeout: 10000 }).should("contain.text", latestEntity);
    }

    cy.wait(3000);
});

Then("user can filter the created {string}", (type) => {
    const { entityType, subType } = parseEntityType(type);
    const latestEntity = getLatestEntity(entityType, subType);
    const { apiEndpoint } = getDetailsByType(entityType, subType);
    cy.log(`Filtering for ${entityType}${subType ? " - " + subType : ""}: ${latestEntity}`);

    // cy.intercept("GET", apiEndpoint).as("wait");

    cy.get(OR.searchInput, { timeout: 10000 })
        .clear()
        .type(latestEntity);

    cy.get(OR.filterText, { timeout: 10000 })
        .contains("Filter")
        .first()
        .click({ force: true });

    cy.get(OR.applyFilterButton)
        .contains("Apply Filters")
        .should("be.visible")
        .click({ force: true });

    // cy.wait("@wait", { timeout: 15000 });

    cy.get(OR.table, { timeout: 15000 })
        .should("be.visible")
        .contains("td", latestEntity, { timeout: 15000 })
        .should("be.visible");

    cy.get(OR.table).should("have.length", 1);
    cy.wait(5000);
});

Then("user can {string} the {string} details from Actions > {string}", (action, type, buttonLabel) => {
    const { entityType, subType } = parseEntityType(type);
    const policyName = getLatestEntity(entityType, subType);

    cy.get(`button[title="${buttonLabel}"]`).click();
    cy.get(OR.header, { timeout: 10000 }).should("contain.text", policyName);
    cy.contains('div', `${Cypress.env('ComponentType')} component`, { timeout: 10000 }).should('be.visible');
    cy.get(OR.activeTab(action)).invoke("attr", "class").should("match", /_active_/);
});

Then("user should be check existing option > {string} > {string}", (headerOption, option) => {
    cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        .scrollIntoView()
        .click({ force: true });
    if (option.includes("Add Application")) {
        const parts = option.split(" > ").map((s) => s.trim());

        cy.intercept("GET", OR.apiManagedConfig).as("managedConfig");

        // Click "Add Application" and VERIFY modal opens
        // cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        //     .parent("div")
        //     .siblings("div")
        //     .find('button[data-testid^="add application"]')
        //     .click({ force: true });

        // cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        //     .parent("div")
        //     .siblings("div")
        //     .within(() => {
        //         cy.get('button[data-testid^="add application"]')
        //             .click();
        //     });

        cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
            .parent("div")
            .siblings("div")
            .within(() => {

                cy.get('button[data-testid^="add application"]', { timeout: 15000 })
                    .should("exist")            
                    .then(($btn) => {
                        cy.wrap($btn).click({ force: true });
                    });

            });

        // 🔐 CRITICAL: verify click actually worked
        cy.get('button[data-testid^="package name"]', { timeout: 15000 })
            .should("be.visible");

        // Now continue safely
        cy.get('button[data-testid^="package name"]')
            .click({ force: true });

        cy.get(OR.inputText, { timeout: 10000 })
            .first()
            .should("be.visible")
            .clear({ force: true })
            .type(parts[2], { force: true });

        cy.contains("span", /^Add$/, { timeout: 10000 })
            .should("be.visible")
            .closest("button")
            .click({ force: true });

        cy.wait("@managedConfig", { timeout: 20000 });
        cy.get(OR.tableRowChevron, { timeout: 10000 }).first().click({ force: true });

    }
    // Add permission
    else if (option.includes("Add permission")) {
        const parts = option.split(" > ").map((s) => s.trim());

        cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
            .scrollIntoView()
            .then(($header) => {
                const $section = $header.closest(OR.sectionContainer);
                cy.wrap($section)
                    .parent()
                    .within(() => {
                        cy.get('button[data-testid^="add permission"]').click({ force: true });
                    });
            });

        cy.contains('span', /^Permission policy$/i,).siblings('div').click({ force: true });
        cy.contains('span', parts[1])
            .parent('div')
            .click({ force: true });
        cy.contains('span', /^Grant type$/i,).siblings('div').click({ force: true });
        cy.contains('span', parts[2])
            .parent('div')
            .click({ force: true });

    }
    // Wifi Roaming
    else if (option.includes("Wifi Roaming Settings")) {
        const parts = option.split(" > ").map((s) => s.trim());
        cy.contains(OR.buttonSelector, parts[1], { timeout: 10000 }).click({ force: true });
        cy.get(OR.wifiSSIDInput).clear({ force: true }).type(parts[2], { force: true });
    }
    // Screen brightness
    else if (option.includes("Screen brightness")) {
        const parts = option.split(" > ").map(s => s.trim());
        const [label, dropdownValue, sliderCommand] = parts;
        cy.contains('span', label).siblings('div').click({ force: true });
        cy.contains('span', dropdownValue)
            .parent('div')
            .click({ force: true });
        if (sliderCommand && sliderCommand.startsWith("Set")) {
            const value = sliderCommand.replace("Set", "").trim();

            cy.contains("span", /^Fixed brightness level:/, { timeout: 10000 })
                .parents("div")

                .find('input[type="range"]')
                .then($range => {
                    setRangeValue($range, value);
                });

            // Validate slider updated
            cy.get('input[type="range"]')
                .should("have.value", value);

            cy.contains("span", `Fixed brightness level: ${value}%`, { timeout: 10000 })
                .should("exist");

        }
    }
    // Launcher
    else {
        switch (option) {
            case "Replace home screen with a launcher only displaying configured applications":
                testId = OR.kioskCustomLauncherEnabled;
                break;

            case "Outlet":
                testId = OR.outlet;
                break;
            case "I agree to Managed Google Play Agreement":
                testId = OR.enterpriseGoogle;
                break;
            default:
                throw new Error(`❌ Unrecognized launcher option: "${option}"`);
        }
        cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
            .within(() => {
                cy.contains('span', option, { timeout: 10000 })
                    .closest('span[tabindex="0"]')
                    .click({ force: true });
            });
    }
});

Then("User selects {string}", (option) => {
    cy.get('[data-testid="applications.0.enableDeviceInsights"]', { timeout: 10000 })
        .within(() => {
            cy.contains('span', option, { timeout: 10000 })
                .closest('span[tabindex="0"]')
                .click({ force: true });
        });
    cy.get(OR.deviceInsightsTimeIntervalDropdown, { timeout: 10000 })
        .click({ force: true });

    cy.contains('span', 'Every 4 hours', { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });
});

Then("user will update the {string}", (type) => {
    const { apiEndpoint } = getDetailsByType(type);
    const { entityType, subType } = parseEntityType(type);
    const latestEntity = getLatestEntity(entityType, subType);
    cy.log(`Checking for ${entityType}${subType ? " - " + subType : ""}: ${latestEntity}`);

    cy.intercept({ method: "*", url: apiEndpoint }).as("filterResults");

    cy.get("button", { timeout: 10000 })
        .contains("Update")
        .scrollIntoView()
        .should("be.visible")
        .click({ force: true });

    cy.wait("@filterResults", { timeout: 15000 });
    verifyToastMessage(`The ${latestEntity} has been updated.`);
    cy.wait(5000);
});

Then("user can validate the {string} details from Actions > {string} > {string} > {string}",
    (type, buttonLabel, headerOption, option) => {
        const { entityType, subType } = parseEntityType(type);
        const policyName = getLatestEntity(entityType, subType);

        cy.intercept("GET", OR.apiFilterResults).as("filterResults");
        cy.wait("@filterResults", { timeout: 15000 });

        cy.get(OR.div, { timeout: 10000 })
            .find(`button[title="${buttonLabel}"]`)
            .click({ force: true });

        cy.get(OR.header, { timeout: 10000 }).should("contain.text", policyName);
        cy.get(OR.div).contains(headerOption).click({ force: true });

        cy.contains(OR.spanLabel, option, { timeout: 10000 })
            .should('be.visible')
            .parents(OR.checkboxParent)
            .first()
            .find(OR.checkedIcon)
            .should('exist');
    }
);

Then("custom configured {string} should not be visible in {string} page", (type, pageName) => {
    cy.get(OR.table, { timeout: 15000 }).should("contain.text", "No match could be found!");
});

Then("user click on {string} > {string} > {string}, user can configure APN details with following:",
    (section, toggle, action, dataTable) => {
        const fields = dataTable.rowsHash();

        cy.contains("div", section, { timeout: 10000 }).click({ force: true });

        const [status, dropdownLabel] = toggle.split(/\s+(.+)/);
        selectDropdown(dropdownLabel, status, "apnPolicy.overrideApns");
        cy.contains("button, span, div", action, { timeout: 10000 })
            .scrollIntoView()
            .click({ force: true });

        selectDropdown("Apn Types", fields.ApnTypes, "apnPolicy.apnSettings.0.apnTypes");

        cy.get(OR.apnInput).scrollIntoView().should('be.visible').clear().type(fields.Apn, { delay: 50 });
        cy.get(OR.apnDisplayNameInput).scrollIntoView().should('be.visible').clear().type(fields.DisplayName, { delay: 50 });

        selectDropdown("Always On Setting", fields.AlwaysOnSetting, "apnPolicy.apnSettings.0.alwaysOnSetting");
        selectDropdown("Auth Type", fields.AuthType, "apnPolicy.apnSettings.0.authType");
        selectDropdown("Network Types", fields.NetworkTypes, "apnPolicy.apnSettings.0.networkTypes");
    }
);

Then("user configure another configuration by {string}", (instruction) => {
    const [action, labelText] = instruction.split(/\s*-\s*/);

    cy.get(OR.bluetoothCheckbox)
        .find('span[class*="_icon_"]')
        .first()
        .click({ force: true });

    cy.log(`"${labelText}" has been ${action.toLowerCase()}ed`);
});

Then("user can view the configurations on {string}", (section, dataTable) => {
    const fields = dataTable.rowsHash();

    // 1️⃣ Verify section header is visible
    cy.get("div", { timeout: 10000 })
        .contains(section)
        .click({ force: true });
    // 2️⃣ Validate text fields
    const fieldTestIds = {
        OverrideApns: 'apnPolicy.overrideApns',
        ApnTypes: 'apnPolicy.apnSettings.0.apnTypes',
        Apn: 'apnPolicy.apnSettings.0.apn',
        DisplayName: 'apnPolicy.apnSettings.0.displayName',
        AlwaysOnSetting: 'apnPolicy.apnSettings.0.alwaysOnSetting',
        AuthType: 'apnPolicy.apnSettings.0.authType',
        NetworkTypes: 'apnPolicy.apnSettings.0.networkTypes'
    };

    Object.entries(fields).forEach(([key, value]) => {
        const testId = fieldTestIds[key];
        if (!testId || !value) return;
        const labelText = key === "OverrideApns" ? "OverrideApns" : key.replace(/([A-Z])/g, " $1").trim();
        cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
            // .should('be.visible')
            .within(() => {
                cy.contains('span', labelText)
                    .parent()
                    .find('span')
                    .last()
                    .should('have.text', value);
            });
    });

    if (fields.Checkbox) {
        const [labelText, expectedState] = fields.Checkbox.split(/\s*-\s*/);
        const checkboxTestId = 'bluetoothContactSharingDisabled';

        cy.get(`[data-testid="${checkboxTestId}"]`, { timeout: 15000 })
            .should('exist')
            .scrollIntoView({ ensureScrollable: true })
            .and('be.visible')
            .within(() => {
                cy.contains('span', new RegExp(`^${labelText}$`, 'i'), { timeout: 10000 })
                    .closest('span[tabindex="0"]')
                    .find('svg')
                    .then(($icon) => {
                        const iconClass = $icon.attr('class') || '';
                        const isChecked = !iconClass.includes('_unchecked_');

                        if (expectedState.trim().toLowerCase() === "unchecked") {
                            cy.log(`✅ Expected unchecked: ${labelText}`);
                            expect(isChecked, `${labelText} should be unchecked`).to.be.false;
                        } else {
                            cy.log(`✅ Expected checked: ${labelText}`);
                            expect(isChecked, `${labelText} should be checked`).to.be.true;
                        }
                    });
            });
    }
});

Then("user should see application {string} added under {string}", (appName, headerOption) => {
    cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 }).click({ force: true });
    cy.get("tbody tr", { timeout: 20000 }).should("contain.text", appName);
});

Then("user should see permission {string} with grant type {string} under {string}", (permission, grantType, headerOption) => {
    cy.get("tbody tr svg.fa-angle-down", { timeout: 10000 }).first().click({ force: true });
    cy.contains("div._headerContent_w5f5g_21", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 }).click({ force: true });
    cy.get("tbody tr", { timeout: 20000 }).should("contain.text", permission).and("contain.text", grantType);
});

Then("the user should enter on {string} > type with {string}, {string}, {string}", (label, first, second, third) => {
    cy.get(OR.accountTypesInput, { timeout: 10000 }).scrollIntoView().should('be.visible').find('input').as('chipInput');
    cy.get('@chipInput').type(`${first}{enter}`);
    cy.get('@chipInput').type(`${second}{enter}`);
    cy.get('@chipInput').type(`${third}{enter}`);
});

Then("the SSID {string} should be visible under {string}", (ssid, sectionPath) => {
    const parts = sectionPath.split(" > ").map(s => s.trim());
    cy.contains("div", new RegExp(`^${parts[0].trim()}`, "i"), { timeout: 10000 }).click({ force: true });
    cy.get(OR.wifiSSID).within(() => {
        cy.contains('span', 'SSID').siblings('span').should('be.visible').and('have.text', ssid);
    });
});

Then('the account types {string} and {string} should be listed under {string}', (first, second, sectionLabel) => {
    cy.get(OR.accountTypesInput, { timeout: 10000 })
        .scrollIntoView()
        .should('be.visible')
        .within(() => {
            cy.contains('span', sectionLabel, { matchCase: false })
                .siblings(OR.readonlySpan)
                .should('be.visible')
                .and('contain.text', first)
                .and('contain.text', second);
        });
});

Then("the location tracking should be displayed as {string}", (frequency) => {
    cy.contains("span._label_tql9z_13", /^Location tracking$/i, { timeout: 10000 })
        .parents("div._controlHolder_tql9z_5")
        .within(() => {
            cy.contains(OR.readonlySpan, frequency, { timeout: 10000 })
                .should("exist")
                .and("be.visible");
        });
});

Then("the user sets the {string} > {string}", (settingLabel, value) => {
    cy.contains('span', settingLabel).siblings('div').click({ force: true });
    cy.contains('span', value)
        .parent('div')
        .click({ force: true });
});

Then('the screen brightness should be displayed as {string} > {string}', (headerOption, option) => {
    cy.contains(OR.sectionHeader, new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        .scrollIntoView()
        .click({ force: true });

    const parts = option.split(" > ").map(s => s.trim());
    const [label, dropdownValue, sliderCommand] = parts;

    cy.contains("span", label)
        .siblings("span")
        .should("contain.text", dropdownValue);

    const [sliderLabel, sliderValue] = sliderCommand.split(" - ").map(s => s.trim());
    cy.contains("span", sliderLabel)
        .siblings("span")
        .should("contain.text", sliderValue);
});

Then('the user validated the {string} should be displayed as {string}', (settingLabel, expectedValue) => {
    cy.contains("span", settingLabel)
        .siblings("span")
        .should("contain.text", expectedValue);
});

Then('user should check existing option > {string} > {string}', (headerOption, option, dataTable) => {
    cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        .scrollIntoView()
        .click({ force: true });

    cy.contains("button", option, { timeout: 10000 })
        .should("be.visible")
        .then(($btn) => {
            const rect = $btn[0].getBoundingClientRect();
            cy.wrap($btn).click(rect.width - 5, rect.height / 2, { force: true });
        });

    const data = dataTable.rowsHash();

    if (data["Receiver App"]) {
        cy.get(`[data-testid="${OR.receiverActivity}"]`, { timeout: 10000 })
            .find('input[type="text"]')
            .should('be.visible')
            .clear({ force: true })
            .type(data["Receiver App"], { force: true });
    }

    if (data["Intent actions"]) {
        cy.get(`[data-testid="${OR.actions}"]`, { timeout: 10000 })
            .find('input')
            .should('be.visible')
            .clear({ force: true })
            .type(data["Intent actions"], { force: true })
            .type('{enter}', { force: true });
    }

    if (data["Intent categories"]) {
        cy.get(`[data-testid="${OR.categories}"]`, { timeout: 10000 })
            .find('input')
            .should('be.visible')
            .clear({ force: true })
            .type(data["Intent categories"], { force: true })
            .type('{enter}', { force: true });
    }
});

Then('the user {string} the checkout option of {string}', (action, labelText) => {
    const keyMap = {
        "Enable bluetooth contact sharing on device": "enableBluetooth",
        "Allow the companion app to be exempt from VPN lockdown if the VPN cannot make a connection": "vpnExemption"
    };

    const selectorKey = keyMap[labelText];
    if (!selectorKey) throw new Error(`No OR mapping found for labelText: ${labelText}`);

    cy.get(`[data-testid="${OR[selectorKey]}"]`, { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .within(() => {
            cy.get('span[class*="_icon_"]').first().then($icon => {
                const isChecked = $icon.attr('class').includes('_checked');
                if ((action.toLowerCase() === 'check' && !isChecked) || (action.toLowerCase() === 'uncheck' && isChecked)) {
                    cy.wrap($icon).click({ force: true });
                }
            });
        });
});

Then('the {string} details should reflect the following updates for {string}:', (componentName, headerOption, dataTable) => {
    cy.contains("div", new RegExp(`^${headerOption.trim()}`, "i"), { timeout: 10000 })
        .scrollIntoView()
        .click({ force: true });

    dataTable.hashes().forEach((row) => {
        const field = row["Field"];
        const expected = row["Expected Value"];

        if (field === "VPN Exemption") {
            const testId = OR.vpnExemption;
            cy.get(`[data-testid="${testId}"]`, { timeout: 10000 })
                .scrollIntoView({ ensureScrollable: true })
                .within(() => {
                    cy.get('span[tabindex="0"]').find('svg').then($icon => {
                        const isChecked = !$icon.attr('class').includes('_unchecked');
                        if (expected.toLowerCase() === "unchecked") expect(isChecked).to.be.false;
                        else expect(isChecked).to.be.true;
                    });
                });
        } else {
            cy.contains("span", field)
                .siblings("span")
                .should("contain.text", expected);
        }
    });
});

Then("user navigates back to {string} page", (pageName) => {
    cy.get(OR.backArrow, { timeout: 10000 }).click();
    cy.get("h1", { timeout: 10000 }).should("contain.text", pageName);
});
