Feature: Enrollment functionality

    @MV-T2577
    Scenario Outline: Zero-touch ID behavior in Reseller and Owner flows
        Given User on Mambo dashboard portal with local IP
        When user logsin as "reseller"
        Then user lands on dashboard page
        And user selects team as "SocialMobile"
        And the user is on the "Team > Settings" page
        And user enters "9999999999" in the "Zero-touch ID" field
        And clicks on "Update team settings" button
        And user selects team as "Automation-Test"
        And the user is on the "Team > Settings" page
        Then user checks and completes "Bind Android Enterprise"
        When the user is on the "Management > Enrollment" page
        Then the user is on the Zero-touch enrollment configuration page
        And user signs out

    @MV-T2566
    Scenario Outline: User can add a new enrollment token with custom Wi-Fi configuration
        Given User on Mambo dashboard portal with local IP
        When user logsin as "owner"
        And user selects team as "Automation-Test"
        And the user is on the "Management > Policies" page
        And user adds a new policy
        Then custom configured "policy" should "be" visible in "Policies" page
        Given the user is on the "Management > Enrollment" page
        When the user is on the Create Enrollments Token page
        And the user fills in the required fields and clicks Create
            | field              | value                |
            | policyOrGroup      | <policyOrGroup>      |
            | provisioningLocale | <provisioningLocale> |
            | wifiNW             | <wifiNW>             |
            | personalUsage      | <personalUsage>      |
            | checkBoxOption     | <checkBoxOption>     |
        Then a new enrollment token should be created and the user should be navigated back to the Enrollments page
        And the user views the list of enrollment token created
        And the user should be able to view the token details in token preview
        And user signs out
        Examples:
            | policyOrGroup | provisioningLocale       | wifiNW               | personalUsage | checkBoxOption |
            | policy        | English (United Kingdom) | Auto-connect/WPA-PSK |               | One-time use   |


    @MV-T2557
    Scenario Outline: User can view enrollment tokens with use mobile data for enrollment enabled
        Given User on Mambo dashboard portal with local IP
        When user logsin as "owner"
        And user selects team as "Automation-Test"
        And the user is on the "Management > Policies" page
        And user adds a new policy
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
        Then a new enrollment token should be created and the user should be navigated back to the Enrollments page
        And the user views the list of enrollment token created
        And the user should be able to view the token details in token preview
        And user signs out
        Examples:
            | policyOrGroup | provisioningLocale       | wifiNW | personalUsage | checkBoxOption                 |
            | policy        | English (United Kingdom) |        |               | Use mobile data for enrollment |
