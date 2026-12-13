# FixMate frontend demo

## Role selection and demo sign-in

The app opens on role selection. Choosing Customer, Technician, or Admin opens
the shared demo login form with role-specific copy. Submitting non-empty demo
form values (with a password of at least six characters) only navigates to a
local dashboard preview. It does not authenticate a user, validate credentials,
or create a session.

Only the Customer login offers the customer registration screen. That form is
also a frontend-only preview and does not create or save an account. Customer
registration does not grant technician status. Technician verification and
Admin authorization are not performed by this demo.

## Required backend security

The selected role is temporary client-side navigation state and is untrusted.
When authentication is implemented, the backend must determine the authenticated
user's actual role and permissions from trusted server-side records and verify
them for every protected API request before returning role-specific data or
performing actions. Never grant dashboard/API access based on a role sent by
the client.

Technician onboarding and verification, and Admin authorization and
permissions, must be enforced by the backend. A client-selected role or
customer registration must never be treated as proof of technician verification
or Admin privileges.
