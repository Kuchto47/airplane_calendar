'use server';
import { withAuth, getWorkOS, switchToOrganization } from '@workos-inc/authkit-nextjs';
import { dbClient } from '../supabase/serverClient';
import { isUserAllowedPilotWithoutOrgCached } from '../supabase/serverCachedQueries';

export async function createPilot() {
  const { user } = await withAuth({ ensureSignedIn: true });

  // 1. Authorize: must be allowed pilot (re-check on the server)
  const isUserAllowed = await isUserAllowedPilotWithoutOrgCached(user.id)
  if (!isUserAllowed) throw new Error('Not allowed');

  const workos = getWorkOS();

  // 2. Organization in WorkOS
  const org = await workos.organizations.createOrganization({ name: `${user.email}'s org` });

  try {
    // 3. Me as admin of it
    await workos.userManagement.createOrganizationMembership({
      organizationId: org.id,
      userId: user.id,
      roleSlug: 'admin',
    });

    // FIXME make a transaction, maybe as pgsql function that i will trigger here...
    const { error: pilotError } = await dbClient.from('pilot').insert({
      id: org.id,
      name: `${user.firstName} ${user.lastName}`,
    });
    if (pilotError) throw pilotError;

    const { error: pilotAllowlistError } = await dbClient.from('pilot_allowlist').update({
      pilot_id: org.id,
    }).eq('user_id', user.id);
    if (pilotAllowlistError) throw pilotAllowlistError;
    // END FIXME
  } catch (e) {
    // undo, so a retry doesn't leave an orphan organization in WorkOS
    await workos.organizations.deleteOrganization(org.id).catch(() => {});
    throw e;
  }

  // 5. Make this the selected organization in my session
  // TODO maybe i dont need this the way i am building this
  await switchToOrganization(org.id);
}