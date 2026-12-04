# DOMAIN SPEC. Written by humans, reviewed by two people.
#
# Only rules that would hold in any channel: browser, app, API, a phone call
# to the front desk. No pages, no buttons, no clicks.

Feature: Booking a room

  Background:
    Given Gunther has an account
    And Sebastian has an account

  Rule: A booking belongs to the person who made it

    Example: Gunther sees his own booking
      Given Gunther is logged in
      When Gunther books room 12 from 2027-05-03 to 2027-05-05
      Then Gunther has a confirmation for that booking
      And Gunther sees that booking among his bookings

    Example: Sebastian can neither see nor open Gunther's booking
      Given Gunther is logged in
      And Gunther has booked room 12 from 2027-05-03 to 2027-05-05
      And Sebastian is logged in
      Then Sebastian does not see Gunther's booking among his bookings
      And Sebastian cannot open Gunther's booking by its reference

  Rule: Placing the same order twice creates one booking

    # In the browser this is a double click. Over an API it is a retry.
    # On the phone it is saying "yes, book it" twice. The rule is the same.
    Example: Gunther places the same order twice at once
      Given Gunther is logged in
      When Gunther places the same order for room 12 from 2027-05-03 to 2027-05-05 twice at once
      Then Gunther has exactly one booking
