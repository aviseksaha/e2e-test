Feature: Subscription change script
    @MV-T2896
    Scenario: User can Change Subscription Plan as Owner
        Given User on Mambo dashboard portal with local IP
        Then user logsin as "owner"
        Then user lands on dashboard page
        And user clicks on menu option "Billing"
        Then user captures current subscription details and clicks Change Subscription
        And user changes the subscription to the first available plan
        And validate the confirmation notification
        And user validates the updated subscription
        And user signs out
    # @MV-T2897
    # Scenario: User can Change Subscription Plan as Admin
    #     Given User on Mambo dashboard portal with local IP
    #     Then user logsin as "reseller"
    #     Then user lands on dashboard page
    #     And user clicks on menu option "Billing"
    #     Then user captures current subscription details and clicks Change Subscription
    #     And user changes the subscription to the first available plan
    #     And validate the confirmation notification
    #     And user validates the updated subscription
    #     And user signs out