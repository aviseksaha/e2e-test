Feature: Policy functionality

    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"

    @MV-T2472
    Scenario: User can create new policy
        And the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        And user signs out

    @MV-T2473
    Scenario: User can edit an existing policy
        Given the user is on the "Management > Policy Components" page
        When user creates a policy component with "Kiosk" type
        Then custom configured "policy component - Kiosk" should "be" visible in "Policy Components" page
        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        And user clicks on "Components"
        When the user modifies the created policy and adds the previously created policy component of type "Kiosk"
        And user will update the "policy"
        Then user can filter the created "policy"
        And the updated policy should display the "Kiosk" type component
        And user signs out

    @MV-2568
    Scenario: User can select a policy for the enrollment token
        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        When the user is on the "Management > Enrollment" page
        And the user is on the Create Enrollments Token page
        Then the user fills in the required fields and clicks Create
            | field              | value                |
            | policyOrGroup      | <policyOrGroup>      |
            | provisioningLocale | <provisioningLocale> |
            | wifiNW             | <wifiNW>             |
            | personalUsage      | <personalUsage>      |
            | checkBoxOption     | <checkBoxOption>     |
        And a new enrollment token should be created and the user should be navigated back to the Enrollments page
        And the user views the list of enrollment token created
        And user signs out
        Examples:
            | policyOrGroup | provisioningLocale       | wifiNW | personalUsage | checkBoxOption                 |
            | policy        | English (United Kingdom) |        |               | Use mobile data for enrollment |
