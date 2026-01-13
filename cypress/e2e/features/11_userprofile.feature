Feature: User profile update
    @MV-T2892
    Scenario: Verify User Profile Page Functionality
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Profile" page
        And user enters "name" as "Kadir"
        And user enters "phoneNumber" as "0000000000"
        And user selects from the dropdown of "Country" as "United States of America"
        And user selects from the dropdown of "Time zone" as "America / Los Angeles"
        And user selects from the dropdown of "Language" as "English (United States)"
        And user selects from the dropdown of "Preferred team" as "Automation-Test"
        Then clicks on "Update Settings" button
        And a pop-up notification should appear saying "Your profile has been successfully updated."
        And user navigates to Dashboard page and verifies user name as "Kadir"
        And user signs out
        
    @MV-T2895
    Scenario: Verify Admin Profile Page Functionality
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "admin"
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Profile" page
        And user enters "name" as "Test A"
        And user enters "phoneNumber" as "0000000000"
        And user selects from the dropdown of "Country" as "United States of America"
        And user selects from the dropdown of "Time zone" as "America / Los Angeles"
        And user selects from the dropdown of "Language" as "English (United States)"
        And user selects from the dropdown of "Preferred team" as "Automation-Test"
        Then clicks on "Update Settings" button
        And a pop-up notification should appear saying "Your profile has been successfully updated."
        And user navigates to Dashboard page and verifies user name as "Test A"
        And user signs out
