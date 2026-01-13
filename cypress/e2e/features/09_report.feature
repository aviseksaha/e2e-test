Feature: Report generation script
    Background: Login Mambo
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        And user selects team as "Automation-Test"
        And the user is on the "Compliance > Reports" page
        Then clicks on "Request Report" button
    @MV-T2899
    Scenario: Verify App version report
        And user selects report of report type "App version (CSV)"
        And user enters packages for report as "com.package"
        And clicks on "Generate report" button
        And a pop-up notification should appear saying "Generate report request is successful."
        And user should verify that "App version (CSV)" report is generated with today's date and time
        Then user clicks on download report
        And user verifies the downloaded report contains correct columns for "App version (CSV)"
        And the user should receive an email with the subject "Automation-Test Report Generated" and click on "Go to reports dashboard" link
        And the user deletes the report "App version (CSV)"
        Then deleted report "App version (CSV)" should "not be" visible
        And user signs out

    @MV-T2898
    Scenario: Verify Basic version report
        And user selects report of report type "Basic assets (CSV)"
        And clicks on "Generate report" button
        And a pop-up notification should appear saying "Generate report request is successful."
        And user should verify that "Basic assets (CSV)" report is generated with today's date and time
        Then user clicks on download report
        And user verifies the downloaded report contains correct columns for "Basic assets (CSV)"
        And the user should receive an email with the subject "Automation-Test Report Generated" and click on "Go to reports dashboard" link
        And the user deletes the report "Basic assets (CSV)"
        Then deleted report "Basic assets (CSV)" should "not be" visible
        And user signs out