Feature: Group functionality

    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"

    @MV-T2567
    Scenario: User can select a group for the enrollment token
        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Given the user is on the "Management > Groups" page
        When user adds a new group
        Then custom configured "group" should "be" visible in "Groups" page
        And the user is navigated to "Dashboard" page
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
        Then user can filter the created "enrollment"
        And custom group configured should be visible
        And user signs out
        Examples:
            | policyOrGroup | provisioningLocale       | wifiNW | personalUsage | checkBoxOption                 |
            | group         | English (United Kingdom) |        |               | Use mobile data for enrollment |
       
    @MV-T2731
    Scenario: Create Group with Kiosk Policy and Cleanup
        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "Kiosk" type
        Then custom configured "policy component - Kiosk" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Kiosk"
        And user can "Configure" the "policy component - Kiosk" details from Actions > "Configure"
        Then user should be check existing option > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        And user will update the "policy component - Kiosk"
        And user can filter the created "policy component - Kiosk"
        And user can validate the "policy component - Kiosk" details from Actions > "View" > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        And user clicks on "Components"
        When the user modifies the created policy and adds the previously created policy component of type "Kiosk"
        And user will update the "policy"
        Then user can filter the created "policy"
        And the updated policy should display the "Kiosk" type component
        Given the user is on the "Management > Groups" page
        When user adds a new group
        Then custom configured "group" should "be" visible in "Groups" page
        And the associated policy should be correctly displayed for the group
        Then user can filter the created "group"
        When the user deletes the created "group"
        Then custom configured "group" should "not be" visible in "Groups" page
        Given the user is on the "Management > Policies" page
        When user can filter the created "policy"
        And the user deletes the created "policy"
        Then custom configured "policy" should "not be" visible in "Policies" page
        Given the user is on the "Management > Policy Components" page
        When user can filter the created "policy component - Kiosk"
        And the user deletes the created "policy component - Kiosk"
        Then custom configured "policy component - Kiosk" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2732
    Scenario: Manage Groups with Kiosk Policy and Verify Filtering
        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "Kiosk" type
        Then custom configured "policy component - Kiosk" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Kiosk"
        And user can "Configure" the "policy component - Kiosk" details from Actions > "Configure"
        Then user should be check existing option > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        And user will update the "policy component - Kiosk"
        And user can filter the created "policy component - Kiosk"
        And user can validate the "policy component - Kiosk" details from Actions > "View" > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        And user clicks on "Components"
        When the user modifies the created policy and adds the previously created policy component of type "Kiosk"
        And user will update the "policy"
        Then user can filter the created "policy"
        And the updated policy should display the "Kiosk" type component
        Given the user is on the "Management > Groups" page
        When user adds a new group
        And user adds a new group
        And user adds a new group
        Then custom configured "group" should "be" visible in "Groups" page
        When the user applies a filter on the "created" "group" using the "created" policy
        Then the created "group" should be visible
        When the user deletes the created "group"
        When the user applies a filter on the "deleted" "group" using the "created" policy
        Then the created "group" should not be visible in the table

        Given the user is on the "Management > Policies" page
        When user can filter the created "policy"
        And the user deletes the created "policy"
        Then custom configured "policy" should "not be" visible in "Policies" page

        Given the user is on the "Management > Policy Components" page
        When user can filter the created "policy component - Kiosk"
        And the user deletes the created "policy component - Kiosk"
        Then custom configured "policy component - Kiosk" should "not be" visible in "Policy Components" page
        And user signs out
    @MV-T2733
    Scenario: Manage Groups with Kiosk Policy and Verify Filtering
        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "Kiosk" type
        Then custom configured "policy component - Kiosk" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Kiosk"
        And user can "Configure" the "policy component - Kiosk" details from Actions > "Configure"
        And user should be check existing option > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        And user will update the "policy component - Kiosk"
        And user can filter the created "policy component - Kiosk"
        And user can validate the "policy component - Kiosk" details from Actions > "View" > "Launcher" > "Replace home screen with a launcher only displaying configured applications"

        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "General" type
        Then custom configured "policy component - General" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - General"
        And user can "Configure" the "policy component - General" details from Actions > "Configure"
        Then user should be check existing option > "The device will remain always on in these charging modes" > "Outlet"
        And user will update the "policy component - General"
        And user can filter the created "policy component - General"
        And user can validate the "policy component - General" details from Actions > "View" > "The device will remain always on in these charging modes" > "Outlet"

        And the user is on the "Management > Policy Components" page
        When user creates a policy component with "Applications" type
        Then custom configured "policy component - Applications" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Applications"
        And user can "Configure" the "policy component - Applications" details from Actions > "Configure"
        Then user should be check existing option > "Application-specific policies: " > "Add Application > Package name > test.com"
        And User selects "Capture App Insights"
        And user will update the "policy component - Applications"

        Given the user is on the "Management > Policies" page
        When user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        And user can filter the created "policy"
        When user clicks on "Components"
        And the user modifies the created policy and adds the previously created policy component of type "Kiosk"
        And the user modifies the created policy and adds the previously created policy component of type "General"
        And the user modifies the created policy and adds the previously created policy component of type "Applications"
        Then user will update the "policy"

        Given the user is on the "Management > Groups" page
        When user adds a new group
        And user adds a new group
        And user adds a new group
        Then custom configured "group" should "be" visible in "Groups" page
        When the user applies a filter on the "created" "group" using the "created" policy
        Then the created "group" should be visible
        When the user deletes the created "group"
        When the user applies a filter on the "deleted" "group" using the "created" policy
        Then the created "group" should not be visible in the table

        Given the user is on the "Management > Policies" page
        When user can filter the created "policy"
        And the user deletes the created "policy"
        Then custom configured "policy" should "not be" visible in "Policies" page

        Given the user is on the "Management > Policy Components" page
        When user can filter the created "policy component - Kiosk"
        And the user deletes the created "policy component - Kiosk"
        Then custom configured "policy component - Kiosk" should "not be" visible in "Policy Components" page
        When user can filter the created "policy component - General"
        And the user deletes the created "policy component - General"
        Then custom configured "policy component - General" should "not be" visible in "Policy Components" page
        When user can filter the created "policy component - Applications"
        And the user deletes the created "policy component - Applications"
        Then custom configured "policy component - Applications" should "not be" visible in "Policy Components" page
        And user signs out