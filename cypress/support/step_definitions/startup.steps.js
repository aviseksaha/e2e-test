import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { checkIfUnchecked, verifyToastMessage, selectDropdown, checkEmailAndVisitLink, login } from "../helpers/commonHelpers.js";
import OR from '../helpers/objectRepository.js';

Given("User on Mambo dashboard portal with local IP", () => {
    cy.visit("/", {
        timeout: 300000,
        failOnStatusCode: false,
        onBeforeLoad: (win) => {
            cy.stub(win, 'onerror').callsFake(() => false);
        },
        // pageLoad: false,
        waitUntil: "domcontentloaded",
    });
    cy.wait(5000);
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.window().then((win) => win.sessionStorage.clear());
});

When("{string} user clicks on sign up and continue", (userAccount) => {
    const accountKey = userAccount.toLowerCase();
    const email = Cypress.env(`${accountKey}_email`);
    const name = Cypress.env(`${accountKey}_name`);
    const password = Cypress.env(`${accountKey}_password`);
    Cypress.env("email", email);
    Cypress.env("name", name);
    cy.get('a').contains("Sign up", { timeout: 10000 }).click({ force: true }, { timeout: 10000 });
    cy.wait(5000);
    cy.get('div[data-testid="email"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("email"), { force: true });
    cy.get('div[data-testid="name"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("name"), { force: true });
    cy.get('div[data-testid="password"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(password, { force: true });

    checkIfUnchecked("acceptsTerms");
    checkIfUnchecked("acceptsEULA");

    cy.get('button[data-testid^="continue-"]', { timeout: 10000 })
        .should('be.visible')
        .click({ force: true }, { timeout: 10000 });
    cy.wait(5000);

});
Then("User should see email verification message", () => {
    cy.contains('h2', 'Check your email').should('be.visible');
    cy.contains("We've sent you a link to verify your email.").should('be.visible');
});

Then("User will receive a verification mail on locally hosted mail server and click on {string} link", (emailLink) => {

    checkEmailAndVisitLink("SocialMobile Registration", emailLink);
    // Function to click Verify button and handle expired link message
    const clickVerifyButton = (attempt = 1) => {
        cy.log(`🔁 Attempt ${attempt}: Clicking Verify button...`);

        // Prefer stable selectors: data-testid or visible text
        cy.contains("button", /^Verify$/i, { timeout: 60000 })
            .should("be.visible")
            .click({ force: true });

        // Check for link expired text message on the page
        cy.get("body").then(($body) => {
            if (
                $body.text().includes("Your link may be expired") &&
                attempt === 1
            ) {
                cy.log("⚠️ Link expired detected — reloading and retrying...");
                cy.reload();
                clickVerifyButton(2); // Retry once
            } else {
                // ✅ Successful redirect check
                cy.url({ timeout: 60000 }).should("include", "/onboarding/user");
                cy.contains("h1", "Set up your account", { timeout: 20000 })
                    .should("be.visible")
                    .then(() => {
                        cy.log("🎉 Email verified and landed on Set up your account page!");
                    });
            }
        });
    };

    clickVerifyButton();
});

Then("user lands on Set up your account page and click on continue", () => {
    // cy.visit("https://admin.localtest.me/v2/onboarding/user", { timeout: 200000, failOnStatusCode: false });
    cy.contains('h1', 'Set up your account', { timeout: 10000 })
        .should('be.visible');
    // cy.get('div[data-testid="name"] input', { timeout: 10000 })
    //     .scrollIntoView({ ensureScrollable: true })
    //     .clear()
    //     .type(Cypress.env("name"), { force: true });
    // cy.get('div[data-testid="acceptsTerms"]', { timeout: 10000 })
    //     .scrollIntoView({ ensureScrollable: true })
    //     .within(() => {
    //         cy.get('span[class*="_icon_"]').first().click({ force: true }, { timeout: 10000 });
    //     });

    cy.get('body').then(($body) => {
        const $div = $body.find('div[data-testid="enablePassword"]');
        if ($div.length) {
            cy.wrap($div)
                .scrollIntoView({ ensureScrollable: true })
                .within(() => {
                    cy.get('span[class*="_icon_"]')
                        .first()
                        .then(($icon) => {
                            const isChecked = $icon.attr('class').includes('_checked');
                            if (isChecked) {
                                cy.wrap($icon).click({ force: true }, { timeout: 10000 });
                            }
                        });
                });
        } else {
            cy.log('⚠️ Skipping enablePassword — element not found');
        }
    });


    cy.get('button[data-testid^="continue-"]', { timeout: 10000 })
        .should('be.visible')
        .click({ force: true }, { timeout: 10000 });
});

Then("Fill below details on Set up your reseller page and continue", (dataTable) => {

    cy.intercept('GET', '**/users/me/memberships?limit=10&page=1').as('allowMembershipPageAPI');
    cy.wait(3000);
    cy.contains('h1', 'Set up your reseller', { timeout: 15000 })
        .should('be.visible');

    const fields = {
        "Stripekey": '[data-testid="resellerStripeKey"] input',
        "PricingURL": '[data-testid="pricingURL"] input',
        "TermsOfServiceURL": '[data-testid="termsOfServiceURL"] input',
        "PrivacyPolicyURL": '[data-testid="privacyPolicyURL"] input'
    };

    dataTable.hashes().forEach(({ field, value }) => {
        const selector = fields[field];

        cy.get(selector, { timeout: 10000 })
            .scrollIntoView()
            .should('be.visible')
            .clear({ force: true })
            .type(value, { delay: 50, force: true });
    });

    cy.get('button[data-testid^="continue"]')
        .scrollIntoView()
        .click({ force: true });
});


Then("user clicks on menu option {string}", (menu) => {
    cy.get(OR.mainMenu(menu), { timeout: 10000 }).click({ force: true }, { timeout: 10000 });
});

Then("User should land on Reseller Dashboard page and click on {string}", (menu) => {
    cy.get(OR.welcomeText, { timeout: 15000 }).should("contain.text", "Welcome");
    cy.get(OR.mainMenu(menu), { timeout: 10000 }).click({ force: true }, { timeout: 10000 });
});

Then("click on {string} default plans", (navigation) => {
    const [menu, submenu] = navigation.split(" > ").map((s) => s.trim());
    cy.get(`button[data-testid*="${menu.toLowerCase().replace(/\s+/g, ' ')}"]`, { timeout: 15000 })
        .contains(new RegExp(`^${menu}$`, 'i'))
        .scrollIntoView()
        .click({ force: true });

    cy.get(`button[data-testid*="${submenu.toLowerCase().replace(/\s+/g, ' ')}"]`, { timeout: 15000 })
        .contains(new RegExp(submenu, 'i'))
        .scrollIntoView()
        .click({ force: true });
});

Then("Create a New Team with required details", () => {

    cy.get('button[data-testid^="socialmobile"]', { timeout: 10000 })
        .contains("SocialMobile")
        .click({ force: true });
    cy.get('button[data-testid^="add new team"]', { timeout: 10000 })
        .contains("Add New Team")
        .click({ force: true });

    cy.get('div[data-testid="name"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("Team"), { force: true });
    cy.get('div[data-testid="slug"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("Slug"), { force: true });
    Cypress.env("User", "automation-test");
    cy.get(OR.addButton, { timeout: 10000 })
        .should("be.visible")
        .click({ force: true }, { timeout: 10000 });

    verifyToastMessage("Automation-Test team has been created successfully!");
});

Then("created team should be visible in Reseller Teams dashboard", () => {
    cy.get(OR.table, { timeout: 15000 }).should("be.visible");
    cy.get(OR.table, { timeout: 10000 }).should("contain.text", Cypress.env("Team"));
});

Then("Click on Actions URL of the created team from the list", () => {

    cy.contains('td', Cypress.env("Team"))
        .parents('tr')
        .find('button[title="Go to team"]')
        .click({ force: true }, { timeout: 10000 });

});

Then(
    "User navigates to new team onboarding page and bind your team with Gmail id with enterprise id {string}",
    (enterpriseId) => {

        const bindEnterprise = () => {
            cy.log("🔄 Executing Bind Enterprise Flow...");

            cy.contains("h1", "Set up your team", { timeout: 15000 }).should("be.visible");

            cy.get('[data-testid="enterpriseGoogleToS"]', { timeout: 15000 })
                .scrollIntoView()
                .within(() => {
                    cy.get('span[class*="_icon_"]').first().click({ force: true });
                });

            cy.window().then((win) => {
                cy.stub(win, "prompt").returns(`enterprises/${enterpriseId}`);
            });

            cy.get('button[data-testid^="bind android enterprise"]', { timeout: 15000 })
                .should("be.visible")
                .click({ force: true });
        };

        // ---- FIRST ATTEMPT ----
        bindEnterprise();

        // ---- WAIT FOR NAVIGATION ----
        cy.wait(5000);

        // ---- CHECK URL FOR REDIRECT ----
        // cy.location("pathname").then((path) => {
        //     if (path.includes("/v2/onboarding/team")) {
        //         cy.log("⚠ Redirected back to onboarding team — retrying bind...");
        //         bindEnterprise();
        //     } else {
        //         cy.log("✔ No redirect — continuing normally.");
        //     }
        // });

        // ---- FINAL VALIDATION ----
        cy.contains("h1", "Android Enterprise Binding", { timeout: 20000 })
            .should("be.visible");

        cy.contains("span", "Your Android Enterprise is connected.", { timeout: 20000 })
            .should("be.visible");

        cy.get('button[data-testid^="continue"]', { timeout: 10000 })
            .click({ force: true },{ timeout: 20000 });
    }
);


Then("User will be landed on the created team as a reseller admin member", () => {
    cy.get(OR.welcomeText, { timeout: 15000 }).should("contain.text", "Welcome");
    const teamName = Cypress.env('Team');

    cy.get(`div[title="${teamName}"]`, { timeout: 10000 })
        .should('be.visible')
        .within(() => {
            cy.contains('span', teamName).should('be.visible');
        });
});

Then("Verify the membership", () => {
    Cypress.env("email", Cypress.env("reseller_email"));
    Cypress.env("name", Cypress.env("reseller_name"));
    const expectedName = Cypress.env("name");
    const expectedEmail = Cypress.env("email");
    cy.get(OR.table, { timeout: 15000 }).should("be.visible");
    cy.get(OR.table, { timeout: 10000 }).should("contain.text", expectedName);

    cy.get("tbody tr", { timeout: 10000 }).each(($row) => {
        cy.wrap($row).within(() => {
            cy.get("td").eq(1).invoke("text").then((name) => {
                if (name.trim() === expectedName) {
                    cy.get("td").eq(2).should("have.text", "Owner");
                    cy.get("td").eq(4).should("have.text", expectedEmail);
                }
            });
        });
    });
});

Then("Click on Add Member to create and onboard a normal member with owner role", () => {

    cy.get('button[data-testid^="actions"]', { timeout: 10000 })
        .contains("Actions")
        .click({ force: true }), { timeout: 10000 };
    cy.get('button[data-testid^="add member"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain.text', "Add Member")
        .click({ force: true }, { timeout: 10000 });

    cy.get('div[data-testid="name"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("owner_name"), { force: true });

    cy.get('div[data-testid="email"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("owner_email"), { force: true });

    Cypress.env("email", Cypress.env("owner_email"));
    Cypress.env("name", Cypress.env("owner_name"));
    cy.get('button[data-testid^="add-"]', { timeout: 10000 })
        .and('contain.text', "Add")
        .click({ force: true }, { timeout: 10000 });
    verifyToastMessage("Member has been added successfully.");

    cy.get(OR.table, { timeout: 15000 }).should("be.visible");
    cy.get(OR.table, { timeout: 10000 }).should("contain.text", "automation-tester");

});
Then("user lands on dashboard page", () => {
    cy.get(OR.welcomeText, { timeout: 15000 })
        .should('contain.text', `Welcome ${Cypress.env('name')}`);
});

Then("user sets the password", () => {
    cy.get('div[data-testid="newPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("owner_password"), { force: true }, { timeout: 10000 });
    cy.get('div[data-testid="conformationPassword"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("owner_password"), { force: true }, { timeout: 10000 });
    cy.get('button[data-testid^="change password"]', { timeout: 10000 })
        .should('be.visible')
        .and('contain.text', "Change password")
        .click({ force: true }, { timeout: 10000 });

    Cypress.env("password", Cypress.env("owner_password"));

    verifyToastMessage("Your password has been changed successfully.");
});

Then("user signs out", () => {
    cy.log("Signing out & resetting to fresh login state...");

    // ==============================================================
    // 1. FULL BROWSER WIPE FUNCTION (reusable)
    // ==============================================================
    const wipeAllBrowserData = () => {
        cy.clearCookies({ log: false });
        cy.clearLocalStorage({ log: false });

        cy.window({ log: false }).then((win) => {
            // Session Storage
            win.sessionStorage.clear();

            // Cache API
            if (win.caches) {
                win.caches.keys().then((keys) => {
                    keys.forEach((key) => win.caches.delete(key));
                });
            }

            // IndexedDB
            if (win.indexedDB && typeof win.indexedDB.databases === "function") {
                win.indexedDB.databases().then((dbs) => {
                    dbs.forEach((db) => {
                        win.indexedDB.deleteDatabase(db.name);
                    });
                });
            }

            // Service Workers
            if (win.navigator?.serviceWorker) {
                win.navigator.serviceWorker.getRegistrations().then((regs) => {
                    regs.forEach((reg) => reg.unregister());
                });
            }
        });
    };

    // ==============================================================
    // 2. IGNORE postMessage ERRORS (common in SPAs)
    // ==============================================================
    Cypress.on("uncaught:exception", (err) => {
        if (err.message.includes("postMessage") || err.message.includes("null")) {
            return false;
        }
        return true;
    });

    // ==============================================================
    // 3. FIRST WIPE – ensure no stale session
    // ==============================================================
    cy.log("Wiping all browser data (pre-logout)");
    wipeAllBrowserData();

    // ==============================================================
    // 4. CHECK CURRENT URL – skip UI logout if already on login
    // ==============================================================
    cy.url().then((currentUrl) => {
        if (currentUrl.includes("/auth/login")) {
            cy.log("Already on login page – skipping UI logout");
            cy.reload();
            return;
        }

        // ==========================================================
        // 5. PERFORM UI LOGOUT
        // ==========================================================
        cy.log("Performing UI logout from dashboard");

        // Go to Dashboard
        cy.get(OR.mainMenu("Dashboard"), { timeout: 15000 })
            .should("be.visible")
            .click({ force: true });

        cy.wait(1500); // debounce

        // Click Sign Out
        cy.get('button[data-testid^="sign out"]', { timeout: 20000 })
            .scrollIntoView()
            .should("be.visible")
            .click({ force: true });

        // Wait for redirect to login
        cy.location("pathname", { timeout: 30000 }).should("include", "/auth/login");
        cy.contains(/sign in to your account/i, { timeout: 15000 }).should("be.visible");
    });

    // ==============================================================
    // 6. FINAL WIPE + FORCE FRESH LOGIN PAGE
    // ==============================================================
    cy.log("Final wipe & forcing fresh login page");
    wipeAllBrowserData();

    cy.visit("https://automation-test.localtest.me/v2/auth/login", {
        timeout: 30000,
        failOnStatusCode: false,
    });

    // ==============================================================
    // 7. FINAL ASSERTIONS – confirm fresh login screen
    // ==============================================================
    cy.url({ timeout: 30000 }).should("include", "/auth/login");
    cy.contains(/sign in to your account/i, { timeout: 15000 }).should("be.visible");
    cy.get('input[placeholder*="email"], input[name="email"], input[type="email"]', {
        timeout: 10000,
    }).should("exist");

    cy.log("User fully signed out. Fresh login screen ready.");
});

Then("user logs in", () => {
    Cypress.config('pageLoadTimeout', 180000);

    cy.clearCookies();
    cy.clearLocalStorage();
    cy.window().then((win) => win.sessionStorage.clear());

    cy.log(`🔐 Logging in as ${Cypress.env("email")}`);
    cy.get(OR.emailInput, { timeout: 20000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("email"), { delay: 50 });

    cy.get(OR.passwordInput, { timeout: 20000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type(Cypress.env("password"), { delay: 50 });

    cy.get(OR.loginButton, { timeout: 20000 }).click({ force: true });

    cy.url({ timeout: 180000 }).should('include', 'dashboard');

    cy.get(OR.welcomeText, { timeout: 60000 })
        .should("be.visible")
        .and("contain.text", "Welcome");
});


Then("verifies the user and the team", () => {
    Cypress.env("User",);
    cy.get('button[data-testid*="-ACTIVE_TEAM-FILTER_ACCORDION_MAXIMIZE"]', { timeout: 10000 })
        .should('contain.text', Cypress.env("Team"))
        .click({ force: true }, { timeout: 10000 });

    const userName = Cypress.env("owner_name");

    cy.get(OR.welcomeText, { timeout: 15000 })
        .should('have.text', `Welcome ${userName}`);

});
Then("user logsin as {string}", (userAccount) => {
    login(userAccount);
    // Verify the UI is ready
    cy.get(OR.welcomeText).should("contain.text", "Welcome");

});

Then("user captures current subscription details and clicks Change Subscription", () => {
    cy.contains("h2", "Current subscription", { timeout: 15000 })
        .should("be.visible");

    cy.get('div[class*="_currentSubscription"]').within(() => {

        cy.get('p[class*="planTitle"]')
            .invoke("text")
            .then((planName) => {
                const plan = planName.trim();
                cy.log(`📘 Current Plan: ${plan}`);
                Cypress.env('currentPlan', plan);
            });

        cy.get('p[class*="planTitle"]')
            .invoke("text")
            .then((planPrice) => {
                const price = planPrice.trim();
                cy.log(`💲 Plan Price: ${price}`);
                Cypress.env('currentPlanPrice', price);
            });

        cy.get('button[data-testid*="subscription"]')
            .click({ force: true });
    });

});

Then("user changes the subscription to the first available plan", () => {
    cy.log("🔍 Selecting the first available subscription plan");

    // Find the first plan via its radio icon
    cy.get('svg[data-icon="circle"], svg[data-icon="circle-check"]', {
        timeout: 15000,
    })
        .first()
        .parents('div')
        .eq(0)
        .as('selectedPlan');

    cy.get('@selectedPlan').within(() => {
        // Capture plan name (first <p>)
        cy.get('p')
            .eq(0)
            .invoke('text')
            .then((planName) => {
                const cleanPlanName = planName.trim();
                Cypress.env('selectedPlanName', cleanPlanName);
                cy.log(`📘 Selected Plan Name: ${cleanPlanName}`);
            });

        // Capture plan price (second <p>)
        cy.get('p')
            .eq(1)
            .invoke('text')
            .then((price) => {
                const cleanPrice = price.trim();
                Cypress.env('selectedPlanPrice', cleanPrice);
                cy.log(`💲 Selected Plan Price: ${cleanPrice}`);
            });

        // Click the plan radio icon
        cy.get('svg[data-icon="circle"], svg[data-icon="circle-check"]')
            .first()
            .click({ force: true });

        cy.log("✅ Plan selected");
    });

    // Confirm subscription change
    cy.contains('button', /confirm|continue|save|update/i, { timeout: 10000 })
        .should('be.visible')
        .click({ force: true });

    cy.log("💾 Subscription change initiated");
});

Then("user validates the updated subscription", () => {
    const planName = Cypress.env("selectedPlanName");
    const planPrice = Cypress.env("selectedPlanPrice");
    const features = Cypress.env("selectedPlanFeatures") || [];

    cy.log("📋 Validating the current subscription...");
    cy.log(`Expected Plan: ${planName}`);
    cy.log(`Expected Price: ${planPrice}`);
    cy.log(`Expected Features: ${features.length}`);
    cy.wait(5000);
    // 🔹 Validate Current Subscription Header
    cy.contains("h2", "Current subscription", { timeout: 10000 })
        .should("be.visible");

    // 🔹 Validate Plan Name and Price (within Current Subscription section)
    cy.contains("h2", "Current subscription")
        .parent("div")
        .within(() => {
            cy.get("p")
                .first()
                .invoke("text")
                .then((displayedPlan) => {
                    const cleanPlan = displayedPlan.trim();
                    cy.log(`✅ Displayed Plan Name: ${cleanPlan}`);
                    expect(cleanPlan).to.include(planName);
                });

            cy.get("p")
                .eq(1)
                .invoke("text")
                .then((displayedPrice) => {
                    const cleanPrice = displayedPrice.trim();
                    cy.log(`✅ Displayed Plan Price: ${cleanPrice}`);
                    expect(cleanPrice).to.include(planPrice);
                });

            // 🔹 Capture and Validate Features
            cy.get("div")
                .filter((_, el) => {
                    return Cypress.$(el).find("span").length > 1; // likely a feature row
                })
                .then(($featureRows) => {
                    const actualFeatures = [];

                    $featureRows.each((_, row) => {
                        const label = Cypress.$(row).find("span").last().text().trim();
                        const icon = Cypress.$(row).find("span").first();
                        const iconClass = icon.attr("class") || "";
                        const isEnabled =
                            iconClass.includes("Enabled") || icon.attr("title")?.includes("Enabled");

                        if (label) {
                            actualFeatures.push({ feature: label, enabled: isEnabled });
                        }
                    });

                    cy.log(`🧩 Captured ${actualFeatures.length} features from UI`);

                    // Validate features with stored data
                    features.forEach((expectedFeature) => {
                        const found = actualFeatures.find(
                            (f) => f.feature === expectedFeature.feature
                        );
                        expect(found, `Feature "${expectedFeature.feature}" should exist`).to.exist;
                        expect(found.enabled, `Feature "${expectedFeature.feature}" enabled state`).to.eq(
                            expectedFeature.enabled
                        );
                    });

                    cy.log(`🎯 Subscription validation successful for "${planName}"`);
                });
        });
});

Then("validate the confirmation notification", () => {
    verifyToastMessage("Plan has be updated successfully.");
});

Then("user selects {string}", (option) => {
    cy.get('button[data-testid*="-ACTIVE_TEAM-FILTER_ACCORDION_MAXIMIZE"]', { timeout: 10000 })
        .click({ force: true });
    cy.get('button[data-testid^="socialmobile"]', { timeout: 10000 })
        .contains(option)
        .click({ force: true });
    cy.wait(3000);
});

Then("reseller changes the subscription to {string}", (option) => {
    selectDropdown("Signup plan", "signupPlanId", option);
    cy.get('div[data-testid="trialPeriodDays"] input', { timeout: 10000 })
        .scrollIntoView({ ensureScrollable: true })
        .clear()
        .type("1", { force: true });
    cy.get('button[data-testid^="configure"]', { timeout: 15000 })
        .should("be.visible")
        .click({ force: true });

    cy.log("💾 Subscription change process completed.");
});

Then("validate the message displayed in billing page as {string}", (expectedMessage) => {
    cy.log(`🧾 Expected billing message: "${expectedMessage}"`);

    cy.get('div[class*="summary"]', { timeout: 10000 })
        .should('be.visible')
        .then(($el) => {
            const actualMessage = $el.text().replace(/\s+/g, ' ').trim();
            cy.log(`📄 Actual billing message: "${actualMessage}"`);

            // Validate full message match
            expect(actualMessage).to.eq(expectedMessage);

            // Extract key values for reuse
            const trialDays = actualMessage.match(/(\d+)-day/)?.[1];
            const planName = actualMessage.match(/uses the\s+(\w+)/)?.[1];

            // Store in Cypress environment for later validation
            if (trialDays) Cypress.env('trialDays', trialDays);
            if (planName) Cypress.env('trialPlan', planName);

            cy.log(`✅ Extracted Trial Period: ${trialDays || 'N/A'} days`);
            cy.log(`✅ Extracted Plan: ${planName || 'N/A'}`);
        });
});

Then("user selects team as {string}", (teamName) => {
    cy.get('body').then($body => {
        const selector = `div[title="${teamName}"]`;
        if ($body.find(selector).length > 0) {
            cy.log(`Team "${teamName}" found directly on screen`);

        } else {
            cy.get('div[title]')
                .filter(':visible')
                .first()
                .then($div => {

                    const visibleTeamName = $div.attr('title');  // capture the title
                    cy.log(`Visible team on screen: ${visibleTeamName}`);

                    const buttonTestId = visibleTeamName.toLowerCase();

                    // Click the displayed team's button
                    cy.get(`button[data-testid^="${buttonTestId}"]`)
                        .scrollIntoView()
                        .click({ force: true });

                    // Now choose the desired team from the dropdown list
                    cy.contains('span', teamName, { timeout: 10000 })
                        .scrollIntoView()
                        .click({ force: true });

                    cy.log(`Team "${teamName}" selected from dropdown`);
                });
        }
    });
    cy.wait(5000);
});
