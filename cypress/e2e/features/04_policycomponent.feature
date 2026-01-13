Feature: Policy Component functionality

    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"
        And the user is on the "Management > Policy Components" page
                
    @MV-T2725
    Scenario: User can create a new policy component
        When user creates a policy component with "Network" type
        Then custom configured "policy component - Network" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Network"
        And user can "View" the "policy component - Network" details from Actions > "View"
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Network"
        And the user deletes the created "policy component - Network"
        Then custom configured "policy component - Network" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2726
    Scenario: User Can Modify Existing Policy Component
        When user creates a policy component with "Kiosk" type
        Then custom configured "policy component - Kiosk" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Kiosk"
        And user can "Configure" the "policy component - Kiosk" details from Actions > "Configure"
        Then user should be check existing option > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        And user will update the "policy component - Kiosk"
        And user can filter the created "policy component - Kiosk"
        And user can validate the "policy component - Kiosk" details from Actions > "View" > "Launcher" > "Replace home screen with a launcher only displaying configured applications"
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Kiosk"
        And the user deletes the created "policy component - Kiosk"
        Then custom configured "policy component - Kiosk" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2790
    Scenario: User Can Modify Network Policy Component
        When user creates a policy component with "Network" type
        Then custom configured "policy component - Network" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Network"
        And user can "Configure" the "policy component - Network" details from Actions > "Configure"
        And user click on "APN Policy" > "Enabled OverrideApns" > "Add APN", user can configure APN details with following:
            | Field           | Value      |
            | ApnTypes        | Enterprise |
            | Apn             | test.com   |
            | DisplayName     | test-apn   |
            | AlwaysOnSetting | Always On  |
            | AuthType        | None       |
            | NetworkTypes    | LTE        |
        And the user "uncheck" the checkout option of "Enable bluetooth contact sharing on device"
        And user will update the "policy component - Network"
        And user can filter the created "policy component - Network"
        And user can "View" the "policy component - Network" details from Actions > "View"
        And user can view the configurations on "APN Policy"
            | Field           | Value                                                  |
            | OverrideApns    | Enabled                                                |
            | ApnTypes        | Enterprise                                             |
            | Apn             | test.com                                               |
            | DisplayName     | test-apn                                               |
            | AlwaysOnSetting | Always On                                              |
            | AuthType        | None                                                   |
            | NetworkTypes    | LTE                                                    |
            | Checkbox        | Enable bluetooth contact sharing on device - Unchecked |
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Network"
        And the user deletes the created "policy component - Network"
        Then custom configured "policy component - Network" should "not be" visible in "Policy Components" page
        And user signs out


    @MV-T2791
    Scenario: User Can Modify Application Policy Component
        When user creates a policy component with "Applications" type
        Then custom configured "policy component - Applications" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Applications"
        And user can "Configure" the "policy component - Applications" details from Actions > "Configure"
        Then user should be check existing option > "Application-specific policies: " > "Add Application > Package name > publictestapp.com"
        And user should be check existing option > "Grant permissions" > "Add permission > android.permission.CAMERA > Grant"
        And user should be check existing option > "Personal usage policies " > "Add Application > Package name > privatetestapp.com"
        And user will update the "policy component - Applications"
        And user can filter the created "policy component - Applications"
        And user can "View" the "policy component - Applications" details from Actions > "View"
        And user should see application "publictestapp.com" added under "Application-specific policies"
        And user should see permission "android.permission.CAMERA" with grant type "Grant" under "Grant permissions"
        And user should see application "privatetestapp.com" added under "Personal usage policies"
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Applications"
        And the user deletes the created "policy component - Applications"
        Then custom configured "policy component - Applications" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2792
    Scenario: User Can Modify Security Policy Component
        When user creates a policy component with "Security" type
        Then custom configured "policy component - Security" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Security"
        And user can "Configure" the "policy component - Security" details from Actions > "Configure"
        Then user should be check existing option > "Connectivity management" > "Wifi Roaming Settings > Add SSID > Social_Mobile_5GHZ"
        And the user should enter on "Account types that can't be managed by the user" > type with "Google", "Bing", "app.com"
        And user will update the "policy component - Security"
        And user can filter the created "policy component - Security"
        And user can "View" the "policy component - Security" details from Actions > "View"
        Then the SSID "Social_Mobile_5GHZ" should be visible under "Connectivity management > Wifi Roaming Settings"
        And the account types "Google" and "Bing" should be listed under "Account types that can't be managed by the user"
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Security"
        And the user deletes the created "policy component - Security"
        Then custom configured "policy component - Security" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2793
    Scenario: User Can Modify General Policy Component
        When user creates a policy component with "General" type
        Then custom configured "policy component - General" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - General"
        And user can "Configure" the "policy component - General" details from Actions > "Configure"
        Then user should be check existing option > "Display settings" > "Screen brightness > Set fixed > Set 60"
        # And the user sets the "Location tracking" > "Every 12 hours"
        And the user sets the "Device heartbeat" > "Every 12 hours"
        And user will update the "policy component - General"
        And user can filter the created "policy component - General"
        And user can "View" the "policy component - General" details from Actions > "View"
        Then the screen brightness should be displayed as "Display settings" > "Screen brightness > Set fixed > Fixed brightness level(%) - 60"
        # And the user validated the "Location tracking" should be displayed as "Every 12 hours"
        And the user validated the "Device heartbeat" should be displayed as "Every 12 hours"
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - General"
        And the user deletes the created "policy component - General"
        Then custom configured "policy component - General" should "not be" visible in "Policy Components" page
        And user signs out

    @MV-T2794
    Scenario: User Can Modify Advance Policy Component
        When user creates a policy component with "Advanced" type
        Then custom configured "policy component - Advanced" should "be" visible in "Policy Components" page
        And user can filter the created "policy component - Advanced"
        And user can "Configure" the "policy component - Advanced" details from Actions > "Configure"
        Then user should check existing option > "Default activity to manage specified intents" > "Add Activity"
            | Field             | Value                           |
            | Receiver App      | com.android.chrome              |
            | Intent actions    | android.intent.action.MAIN      |
            | Intent categories | android.intent.category.DEFAULT |
        And the user "uncheck" the checkout option of "Allow the companion app to be exempt from VPN lockdown if the VPN cannot make a connection"
        And user will update the "policy component - Advanced"
        And user can filter the created "policy component - Advanced"
        And user can "View" the "policy component - Advanced" details from Actions > "View"
        Then the "policy component - Advanced" details should reflect the following updates for "Default activity to manage specified intents":
            | Field             | Expected Value                  |
            | Receiver App      | com.android.chrome              |
            | Intent actions    | android.intent.action.MAIN      |
            | Intent categories | android.intent.category.DEFAULT |
            | VPN Exemption     | Unchecked                       |
        And user navigates back to "Policy components" page
        When user can filter the created "policy component - Advanced"
        And the user deletes the created "policy component - Advanced"
        Then custom configured "policy component - Advanced" should "not be" visible in "Policy Components" page
        And user signs out

