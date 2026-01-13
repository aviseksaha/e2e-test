Feature: password script
    @MV-T2886
    Scenario: Verify User can Change Password and Clear Password from User settings as owner
        Given User on Mambo dashboard portal with local IP
        When user logsin as "owner"
        Then user lands on dashboard page
        And the user is on the "User Settings > Passwords & 2FA" page
        And user changes the old password of "owner" with "owner_new"
        And user signs out
        When user unable to login with old credential of "owner"
        And user logsin as "owner_new"
        Then user lands on dashboard page
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Passwords & 2FA" page
        And the user clicks on Clear Password
        Then a notification should appear saying "An email has been sent to confirm this action. Please follow the email's instructions to proceed."
        And user signs out
        And the user should receive an email with the subject "Remove account password" and click on "Clear password" link
        Given User on Mambo dashboard portal with local IP
        When user unable to login with old credential of "owner_new"
        When user enters "owner" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "owner" Team Dashboard
        And the user is on the "User Settings > Passwords & 2FA" page
        And user sets a new password of "owner"
        And user signs out

    @MV-T2888
    Scenario: Verify User can do password less login as owner
        Given User on Mambo dashboard portal with local IP
        When user enters "owner" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "owner" Team Dashboard
    @MV-T2887
    Scenario: Verify User can Forgot Password and change password after passwordless login as owner
        Given User on Mambo dashboard portal with local IP
        When user enters "owner" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "owner" Team Dashboard
        And user signs out
        When user logsin as "owner"
        Then user lands on dashboard page
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Passwords & 2FA" page
        And user changes the old password of "owner" with "owner_new"
        And user signs out
        When user unable to login with old credential of "owner"
        And user logsin as "owner_new"
        Then user lands on dashboard page
        And user signs out
        When user enters "owner" email
        And user clicks on link "Forgot your password"
        Then the "Forgot password" page should open
        When clicks on "Send reset link" button
        Then a message should appear saying "If the given email is in our database, we will send you the link to reset your password."
        And the user should receive an email with the subject "Password Reset" and click on "Reset your password" link
        And the "Reset your password" page should open
        Then user resets password for "owner"
        Then user lands on dashboard page
        And user signs out

    @MV-T2889
    Scenario: Verify User can Change Password and Clear Password from User settings as admin
        Given User on Mambo dashboard portal with local IP
        When user logsin as "admin"
        Then user lands on dashboard page
        And the user is on the "User Settings > Passwords & 2FA" page
        And user changes the old password of "admin" with "admin_new"
        And user signs out
        When user unable to login with old credential of "admin"
        And user logsin as "admin_new"
        Then user lands on dashboard page
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Passwords & 2FA" page
        And the user clicks on Clear Password
        Then a notification should appear saying "An email has been sent to confirm this action. Please follow the email's instructions to proceed."
        And user signs out
        And the user should receive an email with the subject "Remove account password" and click on "Clear password" link
        Given User on Mambo dashboard portal with local IP
        When user unable to login with old credential of "admin_new"
        When user enters "admin" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "admin" Team Dashboard
        And the user is on the "User Settings > Passwords & 2FA" page
        And user sets a new password of "admin"
        And user signs out


    @MV-T2891
    Scenario: Verify User can do password less login as admin
        Given User on Mambo dashboard portal with local IP
        When user enters "admin" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "admin" Team Dashboard
        And user signs out

    @MV-T2890
    Scenario: Verify User can Forgot Password and change password after passwordless login as admin
        Given User on Mambo dashboard portal with local IP
        When user enters "admin" email
        And the user selects "Send me a magic link over email to login"
        And clicks on "Send a login link" button
        Then a notification should appear saying "If this email exists, we will send you an email to login. Please try to Sign in again if you didn't receive it."
        And the user should receive an email with the subject "SocialMobile Passwordless Login" and click on "Login" link
        Then the user should be redirected to the "admin" Team Dashboard
        And user signs out
        # Given User on Mambo dashboard portal with local IP
        When user logsin as "admin"
        Then user lands on dashboard page
        And user selects team as "Automation-Test"
        And the user is on the "User Settings > Passwords & 2FA" page
        And user changes the old password of "admin" with "admin_new"
        And user signs out
        When user unable to login with old credential of "admin"
        And user logsin as "admin_new"
        Then user lands on dashboard page
        And user signs out
        When user enters "admin" email
        And user clicks on link "Forgot your password"
        Then the "Forgot password" page should open
        When clicks on "Send reset link" button
        Then a message should appear saying "If the given email is in our database, we will send you the link to reset your password."
        And the user should receive an email with the subject "Password Reset" and click on "Reset your password" link
        And the "Reset your password" page should open
        Then user resets password for "admin"
        Then user lands on dashboard page
        And user signs out
