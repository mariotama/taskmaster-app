# 001. Authentication and permissions

**Status:** approved

**Goal:** each person can only reach their own data, and the API never exposes credentials.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-AUTH-01 | Registering with a valid email, username and password returns 201, my data and a token | Pass |
| AC-AUTH-02 | No API response includes the password or its hash | Pass |
| AC-AUTH-03 | Registering with an email already in use returns 409 | Pass |
| AC-AUTH-04 | A password shorter than 6 characters returns 400 and explains why | Pass |
| AC-AUTH-05 | A field that is not allowed on registration, such as `level`, returns 400 | Pass |
| AC-AUTH-06 | I log in with only my email and password | Pass |
| AC-AUTH-07 | An unknown email and a wrong password return the same 401, so the API does not reveal which accounts exist | Pass |
| AC-AUTH-08 | A private route returns 401 with no token or an invalid one | Pass |
| AC-AUTH-09 | A user without the admin role gets 403 when listing or viewing other users, deleting users, creating items or forcing the daily reset | Pass |
| AC-AUTH-10 | Changing my email to one already in use returns 409 | Pass |
| AC-AUTH-11 | Emails are not case-sensitive | Pass |
| AC-AUTH-12 | On the web, opening a private page without a session leads to the login page | Pass |
| AC-AUTH-13 | After logging in I return to the page I asked for, including its filters | **Fail** |
| AC-AUTH-14 | An admin can delete a user together with their data | **Fail** (500) |

## Proposed decisions

- **Login stops asking for the username.** It is required today, but never checked.
- **Two roles, `user` and `admin`.** Every registration creates a `user`; the admin is created when the data is seeded.

## Out of scope

Password recovery, email verification and token renewal.
