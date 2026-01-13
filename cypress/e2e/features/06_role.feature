Feature: Role functionality

    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"

    @MV-T2739
    Scenario: Create and verify a new role with full configurations
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                                                           |
            | Name                                    | Automation-Test-Owner1                                          |
            | Team                                    | Can view, manage and change team security                       |
            | Roles                                   | Can view, manage and delete roles                               |
            | Members                                 | Can view, manage and remove team members and SSO Configurations |
            | Reports                                 | Can view, generate and delete reports                           |
            | Policies, enrollment tokens and devices | Can view policies, enrollment tokens and devices                |
            | Groups                                  | Can view, manage and delete groups                              |
            | Policies                                | Can view, manage and delete policies                            |
            | Enrollment tokens                       | Can view and manage enrollment tokens and zero-touch            |
            | Device commands                         | Select all checkboxes                                           |
            | Device possession                       | Can view and change device's possession state                   |
            | Webhooks                                | Can view, manage and delete webhooks                            |
            | Access tokens                           | Can view, create and delete access tokens                       |
            | Billing                                 | Can view and update plan and billing information                |
        And clicks on "Create" button
        Then the user "added" the role successfully
        And custom configured "role" should "be" visible in "Role" page
        And user views the configured values for the created role
        And user navigates back to "Roles" page
        When the user deletes the created "role"
        Then custom configured "role" should "not be" visible in "Role" page
        And user signs out

    @MV-T2740
    Scenario: Create and verify a new role with view only configurations
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                                            |
            | Name                                    | Automation-Test-Member                           |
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
        And user navigates back to "Roles" page
        When the user deletes the created "role"
        Then custom configured "role" should "not be" visible in "Role" page
        And user signs out

    @MV-T2741
    Scenario: Create and verify a new role with No access configurations
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                     |
            | Name                                    | Automation-Test-NoAccess  |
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
        And user navigates back to "Roles" page
        When the user deletes the created "role"
        Then custom configured "role" should "not be" visible in "Role" page
        And user signs out

    @MV-T2742
    Scenario: Verify Modification of Created Role
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                     |
            | Name                                    | Automation-Test-NoAccess  |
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
        And user navigates back to "Roles" page
        When the user modifies the role with the following:
            | Field                                   | Value                                                     |
            | Name                                    | Automation-Test-Member-Updated                            |
            | Team                                    | Can view, manage and change team security                 |
            | Roles                                   | Can view, manage and delete roles                         |
            | Policies, enrollment tokens and devices | Can view policies, enrollment tokens and devices          |
            | Device commands                         | Can lock devices, Can reset passwords, Can reboot devices |
        And clicks on "Save" button
        Then the user "updated" the role successfully
        And custom configured "role" should "be" visible in "Role" page
        And user views the configured values for the created role
        And user navigates back to "Roles" page
        When the user deletes the created "role"
        Then custom configured "role" should "not be" visible in "Role" page
        And user signs out

    @MV-T2743
    Scenario: Select All functionality in Roles page
        When the user is on the "Team > Roles" page
        And clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                                            |
            | Name                                    | Automation-Test-Member                           |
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
        And user navigates back to "Roles" page
        Then clicks on "Add Role" button
        And the user configures the role with the following:
            | Field                                   | Value                                            |
            | Name                                    | Automation-Test-Member1                          |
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
        And user navigates back to "Roles" page
        Then user "selects" on Select All checkboxes
        And all roles should be selected except Owner
        Then user "unselects" on Select All checkboxes
        And all roles should be unselected including Owner
        Then user "selects" on Select All checkboxes
        And the user deletes the selected roles
        Then all the roles should be removed from the current page except Owner
        And user signs out