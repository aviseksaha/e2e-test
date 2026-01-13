Feature: Member with access script
    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "reseller"
        And user selects team as "Automation-Test"
    @MV-T2921
    Scenario: Member with full configurations role should have full access
        And the user is on the "Team > Members" page
        And clicks on "Actions" button
        And clicks on "Add Member" button
        Then user navigates to "Add Member" page
        When user enters "John Y" in the "Name" field
        And user enters "john.y@example.com" in the "Email" field
        And user selects "Owner" from the "Role" dropdown
        And the permissions should include:
            | Field                                   | Value                                                           |
            | Team                                    | Can view, manage and change team security                       |
            | Roles                                   | Can view, manage and delete roles                               |
            | Members                                 | Can view, manage and remove team members and SSO Configurations |
            | Reports                                 | Can view, generate and delete reports                           |
            | Policies, enrollment tokens and devices | Can view policies, enrollment tokens and devices                |
            | Groups                                  | Can view, manage and delete groups                              |
            | Policies                                | Can view, manage and delete policies                            |
            | Enrollment tokens                       | Can view, manage and delete enrollment tokens                   |
            | Device commands                         | Select all checkboxes                                           |
            | Device possession                       | Can view and change device's possession state                   |
            | Webhooks                                | Can view, manage and delete webhooks                            |
            | Access tokens                           | Can view, create and delete access tokens                       |
            | Billing                                 | Can view and update plan and billing information                |
        And clicks on "Add" button
        Then the new member "John Y" should be added successfully to the team
        And user signs out
        Then User will receive a verification mail on locally hosted mail server and click on "Verify your email" link
        And user lands on Set up your account page and click on continue
        Then user lands on dashboard page
        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "Security" type
        Then custom configured "policy component - Security" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Security"
        And the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        And user clicks on "Components"
        When the user modifies the created policy and adds the previously created policy component of type "Security"
        And user will update the "policy"
        Then user can filter the created "policy"
        And the updated policy should display the "Security" type component
        Given the user is on the "Management > Policies" page
        When user can filter the created "policy"
        And the user deletes the created "policy"
        Then custom configured "policy" should "not be" visible in "Policies" page
        And the user is on the "Management > Policy Components" page
        When user can filter the created "policy component - Security"
        And the user deletes the created "policy component - Security"
        Then user signs out

    @MV-T2922
    Scenario: Member with no access configurations role should see limited configs
        # When the user is on the "Team > Settings" page
        # Then user checks and completes "Bind Android Enterprise"
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                     |
            | Name                                    | Automation-Test-Role12    |
            | Team                                    | Can view team information |
            | Roles                                   | No access                 |
            | Reports                                 | No access                 |
            | Policies, enrollment tokens and devices | No access                 |
            | Webhooks                                | No access                 |
            | Access tokens                           | No access                 |
            | Billing                                 | No access                 |

        And clicks on "Create" button
        Then the user "added" the role successfully
        And custom configured "role" should "be" visible in "Role" page
        And user views the configured values for the created role
        And the user is on the "Team > Members" page
        And clicks on "Actions" button
        And clicks on "Add Member" button
        Then user navigates to "Add Member" page
        When user enters "John F" in the "Name" field
        And user enters "john.f@example.com" in the "Email" field
        And user selects "Automation-Test-Role12" from the "Role" dropdown
        And the permissions should include:
            | Field                                   | Value                      |
            | Team                                    | Can view team information  |
            | Roles                                   | No access                  |
            | Members                                 | No access                  |
            | Reports                                 | No access                  |
            | Policies, enrollment tokens and devices | No access                  |
            | Groups                                  | Can view groups            |
            | Policies                                | Can view policies          |
            | Enrollment tokens                       | Can view enrollment tokens |
            | Device commands                         | Unselect all checkboxes    |
            | Device possession                       | No access                  |
            | Webhooks                                | No access                  |
            | Access tokens                           | No access                  |
            | Billing                                 | No access                  |
        And clicks on "Add" button
        Then the new member "John F" should be added successfully to the team
        And user signs out
        Then User will receive a verification mail on locally hosted mail server and click on "Verify your email" link
        And user lands on Set up your account page and click on continue
        Then user lands on dashboard page
        Then user should not be able to access "Management > Policy Components"
        And user should not be able to access "Management > Policies"
        Then user signs out

    @MV-T2923
    Scenario: Member with view only configurations role should read only access
        # And the user is on the "Team > Settings" page
        # Then user checks and completes "Bind Android Enterprise"
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                                            |
            | Name                                    | Automation-Test-Role-View14                      |
            | Team                                    | Can view team information                        |
            | Roles                                   | Can view roles information                       |
            | Members                                 | Can view team members and SSO Configurations     |
            | Reports                                 | Can view reports                                 |
            | Policies, enrollment tokens and devices | Can view policies, enrollment tokens and devices |
            | Groups                                  | Can view groups                                  |
            | Policies                                | Can view policies                                |
            | Enrollment tokens                       | Can view enrollment tokens                       |
            | Device commands                         | Uncheck all checkboxes                           |
            | Device possession                       | Can view a device's possession state             |
            | Webhooks                                | Can view webhooks                                |
            | Access tokens                           | Can view access tokens                           |
            | Billing                                 | No access                                        |

        And clicks on "Create" button
        Then the user "added" the role successfully
        And custom configured "role" should "be" visible in "Role" page
        And user views the configured values for the created role
        And the user is on the "Team > Members" page
        And clicks on "Actions" button
        And clicks on "Add Member" button
        Then user navigates to "Add Member" page
        When user enters "Test C" in the "Name" field
        And user enters "test.c@example.com" in the "Email" field
        And user selects "Automation-Test-Role-View14" from the "Role" dropdown
        And the permissions should include:
            | Field                                   | Value                                            |
            | Team                                    | Can view team information                        |
            | Roles                                   | Can view roles information                       |
            | Members                                 | Can view team members and SSO Configurations     |
            | Reports                                 | Can view reports                                 |
            | Policies, enrollment tokens and devices | Can view policies, enrollment tokens and devices |
            | Groups                                  | Can view groups                                  |
            | Policies                                | Can view policies                                |
            | Enrollment tokens                       | Can view enrollment tokens                       |
            | Device commands                         | Uncheck all checkboxes                           |
            | Device possession                       | Can view a device's possession state             |
            | Webhooks                                | Can view webhooks                                |
            | Access tokens                           | Can view access tokens                           |
            | Billing                                 | No access                                        |
        And clicks on "Add" button
        Then the new member "Test C" should be added successfully to the team
        And user signs out
        Then User will receive a verification mail on locally hosted mail server and click on "Verify your email" link
        And user lands on Set up your account page and click on continue
        Then user lands on dashboard page
        # And user navigates to Dashboard page and verifies user name as "Test D"
        And the user is on the "Management > Policy Components" page
        And user should not be able to create "Policy Components"
        And the user is on the "Management > Policies" page
        And user should not be able to create "Policies"
        Then user signs out