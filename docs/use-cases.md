# Use Cases Document

This document describes the core Use Cases representing the interactions between actors and the **Pumpo** platform.

---

## Use Case 1: Register and Verify Account

*   **Primary Actor:** Unregistered Visitor
*   **Secondary Actor:** Email Service (Nodemailer)
*   **Preconditions:**
    *   Visitor has a valid email address and access to its inbox.
    *   Visitor is not logged into any existing account.
*   **Main Flow:**
    1.  Visitor navigates to the Registration page.
    2.  Visitor fills in registration details (Full Name, Email, Username, Password, Phone, and Role) and submits the form.
    3.  System validates that the username and email are unique and that the password meets security requirements.
    4.  System hashes the password and generates a unique email verification token.
    5.  System registers the user in the database with status `isEmailVerified = false`.
    6.  System sends an email to the user with a verification link containing the token.
    7.  Visitor opens their email inbox, clicks the verification link, and is redirected to the platform.
    8.  System matches the verification token, sets `isEmailVerified = true`, and displays an activation success message.
*   **Alternative Flow:**
    *   *Alternative Flow A (Duplicate Username/Email):*
        *   At Step 3, if the Username or Email is already registered, the System displays an error message ("User with email or username already exists") and prompts the visitor to enter new details.
    *   *Alternative Flow B (Expired Token):*
        *   At Step 8, if the visitor clicks the verification link after the 24-hour expiration window, the System displays an error message ("Invalid or expired verification token") and prompts them to request a new token.
*   **Postconditions:**
    *   A new user account is successfully created in the database.
    *   The account is marked as verified and can be used for standard logins.

---

## Use Case 2: Log Daily Workout

*   **Primary Actor:** Customer
*   **Preconditions:**
    *   Customer has a verified account.
    *   Customer is logged in and authorized with the `Customer` role.
*   **Main Flow:**
    1.  Customer navigates to their Workout Logs panel.
    2.  Customer enters the workout date and adds exercises, specifying the exercise name, sets, reps, weight, and set-specific notes.
    3.  Customer writes optional overall session summary notes.
    4.  Customer submits the workout log.
    5.  System validates inputs, maps the log to the customer's `userId` and their assigned coach's `coachId`, and saves the log in the database with status `pending`.
    6.  System displays a success toast message ("Workout logged successfully").
*   **Alternative Flow:**
    *   *Alternative Flow A (No Assigned Coach):*
        *   At Step 5, if the customer does not have an assigned coach, the System saves the log with `coachId = null` and displays a warning to link a coach to receive training feedback.
*   **Postconditions:**
    *   A new workout log document is added to the database with `pending` status.
    *   The log is accessible to both the customer and their assigned coach.

---

## Use Case 3: Review Client Logs and Submit Weekly Adherence Score

*   **Primary Actor:** Coach
*   **Preconditions:**
    *   Coach is logged in and authorized with the `Coach` role.
    *   Coach has at least one linked Customer.
    *   The customer has submitted fitness logs for the week.
*   **Main Flow:**
    1.  Coach navigates to their Coach Dashboard and selects a client.
    2.  Coach reviews the client's pending workout and nutrition logs.
    3.  Coach adds feedback comments and changes the log status to `reviewed`.
    4.  Coach navigates to the client's Adherence Score panel.
    5.  Coach inputs compliance percentages (0-100%) for workouts and nutrition.
    6.  Coach requests AI-generated feedback based on the entered scores.
    7.  System displays the generated feedback comment.
    8.  Coach reviews, makes adjustments to the text, and saves the score.
    9.  System records the adherence score document in the database and updates progress statistics.
*   **Alternative Flow:**
    *   *Alternative Flow A (Ownership Restriction Check):*
        *   At Step 2, if the Coach attempts to view or update a log for a client who is not assigned to them, the System blocks access and returns a `403 Forbidden` response ("This customer is not assigned to you").
*   **Postconditions:**
    *   Workout/Nutrition logs are updated with `reviewed` status and feedback.
    *   A weekly adherence score is saved in the database, updating the client's progress charts.

---

## Use Case 4: Purchase Coach Subscription

*   **Primary Actor:** Customer
*   **Secondary Actor:** Stripe Payment Gateway
*   **Preconditions:**
    *   Customer is logged in with a verified account.
    *   Customer is linked to a Coach.
*   **Main Flow:**
    1.  Customer navigates to their billing page and clicks "Purchase Subscription".
    2.  System calls the Stripe Service to generate a Checkout Session, mapping `userId` and `coachId` in the metadata.
    3.  System redirects the customer to the Stripe Checkout page.
    4.  Customer enters card information and clicks "Pay".
    5.  Stripe processes the payment and redirects the customer back to the Pumpo Success page (`/payments/success?session_id={ID}`).
    6.  System verifies the checkout session ID via the API, updates the transaction status in the database to `completed`, and notifies the coach.
    7.  System displays a success screen to the customer.
*   **Alternative Flow:**
    *   *Alternative Flow A (Compensating Webhook Pipeline):*
        *   At Step 5, if the customer closes their browser before redirecting back to the Success page, Stripe sends a background webhook (`checkout.session.completed`) to `/api/v1/payments/webhook`. The System verifies the signature, records the transaction in the database, and sends a notification to the coach.
*   **Postconditions:**
    *   A completed payment document is recorded in the database.
    *   The coach is notified of the payment.

---

## Use Case 5: Restrict User Account

*   **Primary Actor:** Admin
*   **Preconditions:**
    *   Admin is logged in and authorized with the `Admin` role.
*   **Main Flow:**
    1.  Admin navigates to the Users Management list.
    2.  Admin searches for and selects the target user.
    3.  Admin checks the "Restrict Account" toggle and enters a reason for the restriction.
    4.  Admin submits the status change.
    5.  System updates the target user's document in the database, setting `isRestricted = true` and saving the restriction reason.
    6.  System invalidates the target user's active tokens and blocks their access to secured routes.
*   **Alternative Flow:**
    *   *Alternative Flow A (Attempting self-restriction):*
        *   At Step 3, if the Admin attempts to restrict their own account, the System blocks the action and displays an error message.
*   **Postconditions:**
    *   The target user's document is updated with active restriction flags.
    *   The restricted user is blocked from accessing the platform.
