import OR from '../helpers/objectRepository.js';
export function generateRandomSSID() {
  return `SSID_${Math.random().toString(36).substring(2, 8)}`;
}

export function generatePassword(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export function generatePolicyComponentName(type) {
  const randomNumber = Math.floor(Math.random() * 100)
    .toString()
    .padStart(3, "0");
  const formattedType = type.charAt(0).toUpperCase() + type.slice(1);
  return `Test${formattedType}${randomNumber}`;
}

export function generateName(type) {
  const randomNumber = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `${type}_${Date.now()}_${randomNumber}`;
}

export function getNameFromType(type) {
  switch (type.toLowerCase()) {
    case 'policy':
      return Cypress.env("policy");
    case 'policy component':
      return Cypress.env("policy component");
    case 'group':
      return Cypress.env("group");
    case 'enrollment':
      return Cypress.env("enrollment");
    default:
      throw new Error(`Unknown type: ${type}`);
  }
}

export function getDetailsByType(type) {
  const { entityType } = parseEntityType(type);
  switch (entityType.toLowerCase()) {
    case "policy":
      return {
        name: getLatestEntity("policy"),
        apiEndpoint: "/api/platform/**/policies?**"
      };
    case "policy component":
      return {
        name: getLatestEntity("policy component"),
        apiEndpoint: "/api/platform/**/policies/components**"
      };
    case "enrollment":
      return {
        name: getLatestEntity("enrollment"),
        apiEndpoint: "/api/platform/**/enrollments?**"
      };
    case "group":
      return {
        name: getLatestEntity("group"),
        apiEndpoint: "/api/platform/**/groups?**"
      };
    case "role":
      return {
        name: getLatestEntity("role"),
        apiEndpoint: "/api/platform/**/roles?**"
      };
    default:
      throw new Error(`Unknown type: ${type}`);
  }
}

export function verifyTableRow(searchText, expectedCol1, expectedCol2) {
  cy.get('table tbody tr').each(($row) => {
    if ($row.text().includes(searchText)) {
      cy.wrap($row).within(() => {
        // check column 1
        cy.get('td').eq(2).should(($td) => {
          expect($td.text().trim()).to.contain(expectedCol1);
        });

        // if second expected column is provided, check column 2
        if (expectedCol2) {
          cy.get('td').eq(3).should(($td) => {
            expect($td.text().trim()).to.contain(expectedCol2);
          });
        }
      });
    }
  });
}

export function verifyToastMessage(expectedText) {
  cy.contains("p", expectedText, { timeout: 15000 }).should("be.visible");
}


export function storeEntityName(type, name, subType = null, replace = false) {
  const entities = Cypress.env("CreatedEntities") || {};
  const key = type.toLowerCase();

  if (!entities[key]) {
    entities[key] = subType ? {} : [];
  }

  if (subType) {
    const subKey = subType.toLowerCase();
    if (!entities[key][subKey]) {
      entities[key][subKey] = [];
    }
    if (replace && entities[key][subKey].length > 0) {
      // 🔄 replace last
      entities[key][subKey][entities[key][subKey].length - 1] = name;
    } else {
      entities[key][subKey].push(name);
    }
  } else {
    if (replace && entities[key].length > 0) {
      // 🔄 replace last
      entities[key][entities[key].length - 1] = name;
    } else {
      entities[key].push(name);
    }
  }

  Cypress.env("CreatedEntities", entities);
}



export function validateTableEntries(type, { shouldExist = true } = {}) {
  const entities = Cypress.env("CreatedEntities") || {};
  const createdItems = entities[type.toLowerCase()] || [];

  if (createdItems.length === 0) {
    throw new Error(`No created ${type} found in Cypress.env("CreatedEntities")`);
  }

  cy.get("table tbody tr", { timeout: 15000 }).should(($rows) => {
    const tableTexts = [...$rows].map((row) => row.innerText.trim());

    if (shouldExist) {
      tableTexts.forEach((text) => {
        expect(
          createdItems.some((item) => text.includes(item)),
          `Unexpected ${type} found in table: ${text}`
        ).to.be.true;
      });

      createdItems.forEach((item) => {
        expect(
          tableTexts.some((t) => t.includes(item)),
          `Created ${type} "${item}" not found in filtered table`
        ).to.be.true;
      });
    } else {
      createdItems.forEach((item) => {
        expect(
          tableTexts.some((t) => t.includes(item)),
          `Unexpected ${type} "${item}" found in table`
        ).to.be.false;
      });
    }
  });
}
export function getLatestEntity(type, subType = null) {
  const entities = Cypress.env("CreatedEntities") || {};
  const key = type.toLowerCase();

  if (!entities[key]) {
    throw new Error(`No entities found for type: ${type}`);
  }

  if (subType) {
    const subKey = subType.toLowerCase();
    const names = entities[key][subKey] || [];
    if (names.length === 0) {
      throw new Error(`No entities found for type: ${type}, subtype: ${subType}`);
    }
    return names[names.length - 1]; // ✅ last created under subtype
  } else {
    const names = entities[key] || [];
    if (names.length === 0) {
      throw new Error(`No entities found for type: ${type}`);
    }
    return names[names.length - 1]; // ✅ last created under type
  }
}

export function getCreatedEntities(type, subType = null) {
  const entities = Cypress.env("CreatedEntities") || {};
  const key = type.toLowerCase();

  if (!entities[key]) {
    throw new Error(`No entities found for type: ${type}`);
  }

  const value = entities[key];

  if (subType) {
    // Handle subtype case (policy component - kiosk)
    const subKey = subType.toLowerCase();
    if (typeof value !== "object" || Array.isArray(value)) {
      throw new Error(`Subtype lookup failed: ${type} is not structured for subtypes`);
    }
    const name = value[subKey];
    if (!name) {
      throw new Error(`No entity found for type: ${type}, subtype: ${subType}`);
    }
    cy.log(`Entity for ${type} (${subType}): ${name}`);
    console.log("Entity for", type, subType, ":", name);
    return name;
  } else {
    // Handle array-based entities (policy, group, etc.)
    if (!Array.isArray(value)) {
      throw new Error(`Expected entity list for type: ${type}, but found object`);
    }
    if (value.length === 0) {
      throw new Error(`No entities found for type: ${type}`);
    }
    cy.log(`All entities for ${type}: ${JSON.stringify(value)}`);
    console.log("All entities for", type, ":", value);
    return value;
  }
}

export function triggerDeleteForRow(type, name) {
  // Find the row that contains the name
  cy.get("table tbody tr", { timeout: 20000 })
    .contains("td", name)
    .parents("tr")
    .then(($row) => {
      if (type.toLowerCase().includes("policy component")) {
        // Click More inside the row
        cy.wrap($row).within(() => {
          cy.get('[title="More"]').click({ force: true });
        });

        // Click Delete outside the row (global action)
        cy.contains('button span', 'Delete', { timeout: 10000 })
          .should('be.visible')
          .click({ force: true });
      } else {
        // For other entities → Delete is directly inside the row
        cy.wrap($row).within(() => {
          cy.get('[title="Delete"]').click({ force: true });
        });
      }
    });
}

export function confirmAndSubmitDelete() {
  cy.get("form", { timeout: 20000 })
    .should("be.visible")
    .within(() => {
      cy.contains("li", "To continue, type the following", { timeout: 10000 })
        .find("b")
        .invoke("text")
        .then((confirmationText) => {
          cy.get('input[type="text"]').clear().type(confirmationText.trim(), { delay: 50 });
        });
    });

  cy.contains("button", /Delete/i, { timeout: 10000 })
    .should("not.be.disabled")
    .click({ force: true });

}

export function parseEntityType(type) {
  let entityType = type;
  let subType = null;

  if (type.includes(" - ")) {
    const parts = type.split(" - ").map((s) => s.trim());
    entityType = parts[0];
    subType = parts[1];
  }

  return { entityType, subType };
}

export function getIframeBody(iframeSelector) {
  return cy
    .get(iframeSelector)
    .its('0.contentDocument.body').should('not.be.empty')
    .then(cy.wrap);
}

export function verifyField(testId, expectedLabel, expectedValue) {

  cy.get(`[data-testid="${testId}"]`, { timeout: 15000 })
    .within(() => {
      cy.get('span')                 // first span = label
        .first()
        .invoke('text')
        .then(text => {
          expect(text.replace(':', '').trim()).to.eq(expectedLabel);
        });

      cy.get('span')                 // second span = VALUE
        .eq(2)
        .invoke('text')
        .then(value => {
          expect(value.trim()).to.eq(expectedValue);
        });
    });
}


export function setRangeValue($range, value) {
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  ).set;
  nativeInputValueSetter.call($range[0], value);

  $range[0].dispatchEvent(new Event("input", { bubbles: true }));
  $range[0].dispatchEvent(new Event("change", { bubbles: true }));
}

export function selectDropdown(labelText, optionText, testId) {
  // cy.contains('span', labelText).siblings('div').scrollIntoView().click({ force: true });
  // cy.contains('span', new RegExp(`^${optionText}$`, 'i'))
  //   .scrollIntoView()
  //   // .parent('div')
  //   .click({ force: true });
  cy.get(`[data-testid="${testId}"]`)
    .contains('span', labelText)
    .parents('[data-testid]')
    .find('div')
    .eq(1)     // The dropdown immediately after label
    .click({ force: true });

  // cy.get(OR.dropdownOption, { timeout: 10000 })
  //   .filter((_, el) => el.innerText.trim() === optionText)
  //   .first()
  //   .scrollIntoView()
  //   .click({ force: true });

  // cy.get('div[class*="option"] span', { timeout: 10000 })
  //   .filter((_, el) => el.innerText.trim() === optionText.trim())
  //   .first()
  //   .scrollIntoView()
  //   .click({ force: true });
  cy.get('div[class*="option"] span', { timeout: 10000 })
    .filter((_, el) => {
      const text = el.innerText?.trim();
      return text === optionText.trim();
    })
    .first()
    .scrollIntoView()
    .click({ force: true });

}

// Helper function to type into input based on parent label
export function typeInputByLabel(parentSelector, labelText, value) {
  cy.contains(`${parentSelector} ${OR.spanLabel}`, labelText, { timeout: 10000 })
    .parents(OR.controlHolderDiv)
    .find(OR.inputFieldName)
    .clear()
    .should('be.visible')
    .should('not.be.disabled')
    .type(value, { force: true });
}

export function checkEmailAndVisitLink(expectedSubject, emailLink) {
  cy.log(`📨 Checking for email with subject: "${expectedSubject}"`);

  // Cleanup browser storage before accessing mail server
  cy.clearCookies();
  cy.clearLocalStorage();
  cy.window().then((win) => {
    win.sessionStorage.clear();
    if (win.indexedDB) {
      const dbs = ["localforage", "firebaseLocalStorageDb", "appDB"];
      dbs.forEach((db) => {
        try {
          win.indexedDB.deleteDatabase(db);
        } catch (e) {
          cy.log(`⚠️ Failed to delete DB ${db}: ${e.message}`);
        }
      });
    }
  });

  // Visit local mail server (e.g., MailHog / MailDev)
  cy.visit(OR.mailServerURL, {
    timeout: 180000,
    failOnStatusCode: false,
  });

  // Wait for email list to appear and locate the correct subject
  cy.get(OR.emailListLink, { timeout: 60000 })
    .should("exist")
    .contains(expectedSubject)
    .click({ force: true });

  cy.log(`✅ Email with subject "${expectedSubject}" found and opened`);

  // Extract verification link (example pattern for link inside email body)
  getIframeBody(OR.mailIframe)
    .contains("a", emailLink, { timeout: 30000 })
    .invoke("attr", "href")
    .then((url) => {
      cy.log("📩 Extracted verification link:", url);

      cy.wait(3000);

      // ✅ Double cleanup before visiting
      cy.window().then((win) => {
        win.sessionStorage.clear();
        win.localStorage.clear();
        if (win.indexedDB) {
          const dbs = ["localforage", "firebaseLocalStorageDb", "appDB"];
          dbs.forEach((db) => {
            try {
              win.indexedDB.deleteDatabase(db);
            } catch (e) {
              cy.log(`⚠️ Failed to delete DB ${db}: ${e.message}`);
            }
          });
        }
      });

      cy.clearCookies();
      cy.clearLocalStorage();

      // ✅ Visit verification link
      cy.visit(url, { timeout: 240000, failOnStatusCode: false });
      cy.wait(5000);
    });
}

export function login(userAccount) {
  const normalizedAccount = userAccount.toLowerCase().replace(/_new.*$/, "");
  const accountKey = userAccount.toLowerCase();
  const email = Cypress.env(`${normalizedAccount}_email`);
  const password = Cypress.env(`${accountKey}_password`);
  Cypress.env('name', Cypress.env(`${normalizedAccount}_name`));
  cy.log(`🔐 Name as: ${Cypress.env('name')}`);
  if (!email || !password) {
    throw new Error(`Missing env vars for ${userAccount}`);
  }

  cy.log(`🔐 Logging in as: ${userAccount}`);
  cy.get(OR.emailInput, { timeout: 15000 }).clear().type(email, { timeout: 10000 });
  cy.get(OR.passwordInput, { timeout: 15000 }).clear().type(password, { timeout: 10000 });
  cy.wait(3000);
  cy.get('button').contains('Continue').should('be.visible').click({ force: true });
  cy.wait(5000);
  const expectedText = "We couldn't log you in, your credentials are invalid.";
  cy.get('p', { timeout: 15000 }).then(($p) => {
    if ($p.text().includes(expectedText)) {
      cy.log("⚠️ Message detected, clicking Continue again...");
      cy.contains('button', 'Continue', { matchCase: false }).click({ force: true });
      cy.wait(5000);
    }
  });
  cy.window().then((win) => {
    win.stop();
  });
}

export function findLatestDownloadedFile(folder, filePrefix) {
  const dir = path.join(process.cwd(), folder);

  if (!fs.existsSync(dir)) return null;

  const matching = fs.readdirSync(dir).filter(f => f.startsWith(filePrefix));
  if (matching.length === 0) return null;

  return matching
    .map(f => ({
      name: f,
      time: fs.statSync(path.join(dir, f)).mtime
    }))
    .sort((a, b) => b.time - a.time)[0].name;
}


export const isSelected = ($row) => {
  const span = $row.find('td').first().find('span').last();
  if (!span || !span.attr('class')) {
    return false;
  }
  const className = span.attr('class');
  return className.includes("_checked_");
};

export function fieldNameToTestId(field) {
  const map = {
    "Google Play contact email": "contactInfo.contactEmail",
    "Data protection officer": "contactInfo.dataProtectionOfficerName",
    "Data protection officer email": "contactInfo.dataProtectionOfficerEmail",
    "Data protection officer phone": "contactInfo.dataProtectionOfficerPhone",
    "EU representative": "contactInfo.euRepresentativeName",
    "EU representative email": "contactInfo.euRepresentativeEmail",
    "EU representative phone": "contactInfo.euRepresentativePhone"
  };

  return map[field];
}

export function checkIfUnchecked(testId) {
  cy.get(`div[data-testid="${testId}"]`, { timeout: 10000 })
    .scrollIntoView({ ensureScrollable: true })
    .within(() => {
      cy.get('span[class*="_icon_"]').first().then(($icon) => {
        if ($icon.attr('class').includes('_unchecked')) {
          cy.wrap($icon).click({ force: true });
        }
      });
    });
}

export function applyFilter(status, policyName) {
  // Click on Filter button
  cy.contains(OR.dropdownOption, "Filter", { timeout: 10000 })
    .first()
    .click({ force: true });

  cy.wait(5000);
  if (status === "created") {
    // Open Associated Policy dropdown
    cy.contains(`${OR.sectionContainer} ${OR.dropdownOption}`, /^Associated Policy$/, { timeout: 10000 })
      .should("be.visible")
      .click({ force: true });

    // Click the dropdown to select policy
    cy.contains(OR.dropdownOption, "Select Associated Policys", { timeout: 10000 })
      .parent(OR.dropdownSiblingDiv)
      .click({ force: true });

    cy.get(OR.inputText, { timeout: 10000 })
      .should("exist")
      .and("be.visible")
      .and("not.be.disabled")
      .type(policyName);
    cy.contains(OR.dropdownOption, policyName, { timeout: 10000 })
      .click({ force: true });
  }

  // Click Apply Filters button
  cy.get('button[data-testid^="apply filters"]', { timeout: 10000 })
    .should('be.visible')
    .and('contain.text', "Apply Filters")
    .click({ force: true }, { timeout: 10000 });
}

export function handleRoleConfiguration(fields, isModify = false) {
  Cypress.env("lastRoleConfig", fields);

  // Update Role Name only if:
  // - it's configure mode, OR
  // - it's modify mode AND new name provided
  if (!isModify || (isModify && fields.Name)) {
    cy.get(OR.inputField("name"), { timeout: 10000 })
      .scrollIntoView({ ensureScrollable: true })
      .clear({ force: true })
      .type(fields.Name, { force: true, delay: 50 });

    storeEntityName("role", fields.Name, null, isModify);
  }

  const { fieldOrder, fieldToTestId } = getRoleFieldConfig();

  fieldOrder.forEach(fieldName => {
    const value = fields[fieldName];
    if (!value) return;

    const testId = fieldToTestId[fieldName];

    if (fieldName === "Device commands") {
      if (value === "Select all checkboxes") {
        cy.get(`div[data-testid="${testId}"]`)
          .find('div[class^="_checkboxGroup_"]')
          .find('span[tabindex="0"]')
          .each($el => cy.wrap($el).click({ force: true }));
        return;
      }
      if (value === "Uncheck all checkboxes") {
        return;
      }

      // 3️⃣ ELSE → click only the checkbox matching value
      const itemsToSelect = value.split(",").map(v => v.trim());

      itemsToSelect.forEach(option => {
        cy.get(`div[data-testid="${testId}"]`)
          .contains('span', option, { matchCase: false })
          .click({ force: true });
      });

      return;
    }

    // For dropdowns
    selectDropdown(fieldName, value, testId);
  });
}

// cypress/support/roleFields.js

export function getRoleFieldConfig() {
  const fieldOrder = [
    "Team",
    "Roles",
    "Members",
    "Reports",
    "Policies, enrollment tokens and devices",
    "Groups",
    "Policies",
    "Enrollment tokens",
    "Device possession",
    "Webhooks",
    "Access tokens",
    "Billing",
    "Device commands"
  ];

  const fieldToTestId = {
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

  return { fieldOrder, fieldToTestId };
}










