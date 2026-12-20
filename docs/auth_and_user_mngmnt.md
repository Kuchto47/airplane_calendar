# Auth and organizations (WorkOS AuthKit + Supabase)
 
## Roles
- **Super admin (me):** recorded in my own DB, not as a WorkOS role (WorkOS roles belong to an organization membership). Can invite owners from the app.
- **Org admin:** WorkOS `admin` role in one organization. Invites users into it.
- **Member:** WorkOS `member` role.
 
A user can belong to **many** organizations, with a separate role in each. Being super admin doesn't make me admin of other people's organizations.
 
## Database (server access only, RLS on, no policies)
- `super_admins (user_id text primary key)`: my WorkOS user ID, added by hand once.
  - DONE
- `owner_allowlist (email text primary key, organization_id text)`: lowercase email; the ID stays empty until they create their organization. Add my own email too.
  - DONE
 
## Actions (all server side)
| Action | Who | WorkOS | My DB |
|---|---|---|---|
| Invite an owner | super admin | `sendInvitation`, no organization (skip if they have an account) | add email to `owner_allowlist` |
| Create organization | email in `owner_allowlist` with no organization yet | create organization, add `admin` membership, `switchToOrganization` | save `organization_id` |
| Invite a user | `admin` of the selected organization | `sendInvitation` with that organization, role `member` | nothing required |
 
The app shows each button only to those allowed, and every action checks again on the server.
 
Write to my DB first, then call WorkOS, so a failed call can be retried. For organization creation, avoid creating a duplicate on retry.
 
## Switching organizations
- The switcher lists **only** the user's own memberships (`listOrganizationMemberships` for the signed-in `userId`, fetched on the server).
- Selecting one calls `switchToOrganization(orgId)`, so the session's `org_id` and role change.
- All content and permissions follow the selected organization.
- Other organizations are never listed or revealed, including by URL or error message.
 
The app still talks to WorkOS (server side) even though admins never see its dashboard.
 
## Rules to enforce on the server
- [ ] A user can **create** at most one organization (but join many). Check that `organization_id` is empty before creating.
- [ ] Only people **I** invited can create an organization. Check `owner_allowlist`, so ordinary members can't.
- [ ] Only an `admin` can invite, and only into their own organization. Take `organizationId` from the session, never from the browser.
- [ ] Pending invites from several organizations are fine. Each one accepted adds a membership.
- [ ] Check the role for the **selected** organization: admin in one doesn't mean admin in another.
 
## Setup
- [ ] WorkOS: create `admin` and `member` roles.
- [ ] WorkOS: disable public sign-up (invite only).
- [ ] WorkOS JWT template: `role: "authenticated"`, `user_role` for the WorkOS role.
- [ ] Supabase: add WorkOS as a third-party auth provider.
- [ ] Supabase: `org_id text` on shared tables, row-level security comparing it to `auth.jwt() ->> 'org_id'`, for select, insert, update and delete.
 
## Edge cases to decide
- [ ] Admin removes a member: delete the membership. Their current access token stays valid until it expires.
- [ ] The only admin leaves: block this, or transfer the admin role first.
- [ ] Organization deleted: what happens to its Supabase data and members?
- [ ] Invites: admins need to see, resend and revoke pending ones. They expire (7 days by default).
- [ ] Organization creation fails halfway: clean up, or let the user retry without creating a duplicate.
- [ ] Email matching: company-domain invites can be accepted by another address on the same domain. Invites without an organization can be accepted by any address, so **check the signed-up email against my allowlist**.
 
## Before going live
- [ ] Set up a WorkOS production environment with its own keys, roles, JWT template and redirect URI.
- [ ] Add those values to Vercel and update the Supabase integration to the production client ID.
 
## Test
Two organizations and one user who belongs to both: switching changes the content and role. A user in only one organization can't see, select, read or change anything in the other.
 
 ### Temporary edit
 temp edit to be able to create PR from staging branch to main...