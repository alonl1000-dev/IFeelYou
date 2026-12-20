// The server-side stand-in for the Base44 SDK client that `context.getBase44()` returns:
//   .auth.me()                      the signed-in visitor (User record), 401 if none
//   .entities.X / .asServiceRole.entities.X   entity storage (see db.server.js)
//   .asServiceRole.integrations.Core.SendEmail / UploadPublicFile / UploadPrivateFile / CreateFileSignedUrl
// Access checks live in the server functions, as they did on Base44 (they all used the service role).
import { bearerToken, userFromToken } from "@/lib/b44/auth.server";
import { makeEntities } from "@/lib/b44/db.server";
import { createSignedUrl, sendEmail, uploadFile } from "@/lib/b44/integrations.server";

const integrations = {
  Core: {
    SendEmail: sendEmail,
    UploadPublicFile: ({ file }) => uploadFile(file, { isPublic: true }),
    UploadPrivateFile: ({ file }) => uploadFile(file, { isPublic: false }),
    CreateFileSignedUrl: ({ file_uri, expires_in }) => createSignedUrl(file_uri, expires_in),
  },
};

export function createClientFromRequest(request) {
  const token = bearerToken(request);
  let mePromise;
  const me = () => (mePromise ??= userFromToken(token));
  const entities = makeEntities();
  return {
    auth: { me },
    entities,
    integrations,
    asServiceRole: { entities, integrations },
  };
}

// Service-role client for jobs that run without a signed-in visitor (the cron tick).
export function serviceRoleClient() {
  return { entities: makeEntities(), integrations };
}
