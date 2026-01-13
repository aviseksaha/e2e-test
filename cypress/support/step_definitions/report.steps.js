import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { verifyToastMessage, triggerDeleteForRow, confirmAndSubmitDelete } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';
Cypress.on('uncaught:exception', (err, runnable) => {
  console.warn('Ignored uncaught exception:', err.message);
  return false;
});
Then("user selects report of report type {string}", (type) => {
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

});

Then("user enters packages for report as {string}", (packageName) => {
  cy.get('div[data-testid="packages"] input', { timeout: 10000 })
    .scrollIntoView({ ensureScrollable: true })
    .clear()
    .type(packageName, { force: true }, { timeout: 10000 });
});

Then("a pop-up notification should appear saying {string}", (msg) => {
  verifyToastMessage(msg);
});

Then("user should verify that {string} report is generated with today's date and time", (reportType) => {
  const now = new Date();
  const dateOptions = { month: "short", day: "2-digit", year: "2-digit" };
  const expectedDate = now.toLocaleDateString("en-US", dateOptions).replace(",", "");

  cy.log(`📅 Expecting report date to contain: ${expectedDate}`);

  cy.get(OR.table, { timeout: 20000 })
    .contains("td", reportType)
    .should("exist")
    .parents("tr")
    .within(() => {
      cy.get("td")
        .eq(3)
        .invoke("text")
        .then((rawText) => {
          const cleanText = rawText.replace(/\s+/g, " ").trim();
          cy.log(`🕒 Found text: ${cleanText}`);

          const dateTimeRegex = /([A-Za-z]{3}\s\d{2},?\s\d{2}),?\s(\d{1,2}):(\d{2})\s?(AM|PM)/;
          const match = cleanText.match(dateTimeRegex);

          if (!match) {
            throw new Error(`⚠️ Unable to parse date/time from text: ${cleanText}`);
          }

          const [_, datePart, hoursStr, minutesStr, meridian] = match;

          const normalizedDate = datePart.replace(",", "").trim();
          expect(expectedDate).to.include(normalizedDate);
          let hours = parseInt(hoursStr, 10);
          const minutes = parseInt(minutesStr, 10);
          if (meridian === "PM" && hours < 12) hours += 12;
          if (meridian === "AM" && hours === 12) hours = 0;

          const reportTime = new Date();
          reportTime.setHours(hours, minutes, 0, 0);

          const diffMin = Math.abs(now - reportTime) / 60000;
          cy.log(`🧭 Time difference: ${diffMin.toFixed(2)} minutes`);
          expect(diffMin).to.be.lessThan(10);
        });
    });
});

Then("user clicks on download report", () => {
  const downloadBtn = 'button[title="Download"]';

  cy.intercept("GET", "**/reports*").as("getReports");

  // 🔁 One controlled reload
  cy.reload(true);

  // ⏳ Wait for data that controls the button
  cy.wait("@getReports", { timeout: 30000 });

  // 🧠 Let Cypress retry naturally
  cy.get(downloadBtn, { timeout: 30000 })
    .should("exist")
    .scrollIntoView()
    .should(($btn) => {
      // 🔐 Ensure button is truly clickable
      expect($btn).to.be.visible;
      expect($btn).not.to.be.disabled;
    })
    .click({ force: true });
    cy.wait(10000);
});


Then("user validates the downloaded report", () => {
  const filePath = Cypress.config('downloadsFolder') + '/' + DOWNLOAD_FILE_NAME;
  cy.checkComplianceReport(filePath, [col1, col2]);
});

Then("user verifies the downloaded report contains correct columns for {string}", (reportType) => {

  const reportConfigs = {
    "Basic assets (CSV)": {
      fileprefix: "Automation-Test-Basic-Assets-Report",
      columns: [
        "Device Id", "imei", "meid", "Last status report on", "Last heartbeat",
        "Group", "manufacturer", "serialNumber", "model", "compliant",
        "osVersion", "apiLevel", "policyDisplayName", "androidBuildNumber",
        "securityPatchLevel", "Active radio type", "updateStatus",
        "mambo_state", "Friendly Name"
      ]
    },

    "App version (CSV)": {
      fileprefix: "Automation-Test-App-Version-Report",
      columns: [
        "id", "sn", "imei", "friendly_name", "last_sync", "com.package"
      ]
    }
  };

  const config = reportConfigs[reportType];
  if (!config) throw new Error(`Unknown report type: ${reportType}`);

  cy.task("findDynamicDownload", {
    fileprefix: config.fileprefix
  }).then((filePath) => {

    cy.readFile(filePath, { timeout: 15000 }).then((content) => {

      let headerLine = content.split("\n")[0];

      // ⭐ Remove BOM + Windows \r
      headerLine = headerLine.replace(/^\uFEFF/, "").replace(/\r/g, "");

      const actualColumns = headerLine.split(",").map(c => c.trim());

      expect(actualColumns).to.deep.equal(config.columns);
    });
  });
});


When("the user deletes the report {string}", (type) => {
  triggerDeleteForRow(type, type);
  confirmAndSubmitDelete();
  verifyToastMessage(`${type} Report successfully deleted.`);
  cy.wait(2000);
  cy.reload();
  cy.get("table", { timeout: 20000 }).should("be.visible");
});
When("deleted report {string} should {string} visible", (name, visibility) => {
  cy.get(OR.table, { timeout: 15000 }).should("be.visible");

  if (visibility === "not be") {
    cy.get(OR.table, { timeout: 10000 }).should("not.contain.text", name);
  } else {
    cy.get(OR.table, { timeout: 10000 }).should("contain.text", name);
  }

  cy.wait(3000);
});








