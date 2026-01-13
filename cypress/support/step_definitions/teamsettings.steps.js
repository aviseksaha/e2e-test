import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import OR from '../helpers/objectRepository.js';
import { fieldNameToTestId } from "../helpers/commonHelpers.js";

When("the user updates all fields with valid data", (dataTable) => {
    const rows = dataTable.hashes();

    rows.forEach(({ Field, Value }) => {
        cy.log(`Updating: ${Field} → ${Value}`);

        const testId = fieldNameToTestId(Field);
        cy.get(OR.inputByTestId(testId), { timeout: 10000 })
            .scrollIntoView({ ensureScrollable: true })
            .clear()
            .type(Value);
    });
});

Then("the updated values should persist after refreshing the page", (dataTable) => {
    
    const rows = dataTable.hashes(); // [{ Field, Value }]

    // 🔄 Refresh page to check persisted values
    cy.reload();
    cy.wait(3000); // allow UI fields to reload

    rows.forEach(({ Field, Value }) => {
        const testId = fieldNameToTestId(Field);

        cy.log(`🔍 Validating persisted value for: ${Field}`);

        cy.get(`div[data-testid="${testId}"]`, { timeout: 10000 })
            .find("input, textarea")
            .invoke("val")
            .should("eq", Value);
    });
});
