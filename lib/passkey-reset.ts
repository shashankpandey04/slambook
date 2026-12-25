import {
  startAuthentication,
  startRegistration,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from '@simplewebauthn/browser';

type ChallengeResponse = {
  challenge: string;
  rpID: string;
};

async function postPasskey<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/api/passkey', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Passkey request failed.');
  }
  return data as T;
}

export async function getPasskeyChallenge(slug: string): Promise<ChallengeResponse> {
  return postPasskey<ChallengeResponse>({ mode: 'challenge', slug });
}

export async function registerPasskeyWithServer(
  slug: string,
  title: string
): Promise<void> {
  const { challenge, rpID } = await getPasskeyChallenge(slug);

  const userIdBytes = crypto.getRandomValues(new Uint8Array(16));
  const userID = btoa(String.fromCharCode(...userIdBytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+\$/, '');

  const registration: RegistrationResponseJSON = await startRegistration({
    optionsJSON: {
      rp: { name: 'Slambook', id: rpID },
      user: {
        id: userID,
        name: `owner@${slug}`,
        displayName: title || slug,
      },
      challenge,
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },
        { alg: -257, type: 'public-key' },
      ],
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      timeout: 60000,
    },
  });

  await postPasskey<{ ok: true }>({
    mode: 'register',
    slug,
    expectedChallenge: challenge,
    registration,
  });
}

export async function unlockWithPasskey(slug: string): Promise<string> {
  const { challenge, rpID } = await getPasskeyChallenge(slug);

  const assertion: AuthenticationResponseJSON = await startAuthentication({
    optionsJSON: {
      challenge,
      rpId: rpID,
      userVerification: 'preferred',
      timeout: 60000,
    },
  });

  const data = await postPasskey<{ token: string }>({
    mode: 'unlock',
    slug,
    expectedChallenge: challenge,
    assertion,
  });

  return data.token;
}

export async function resetPinWithPasskey(
  slug: string,
  newPin: string
): Promise<void> {
  const { challenge, rpID } = await getPasskeyChallenge(slug);

  const assertion: AuthenticationResponseJSON = await startAuthentication({
    optionsJSON: {
      challenge,
      rpId: rpID,
      userVerification: 'preferred',
      timeout: 60000,
    },
  });

  await postPasskey<{ ok: true }>({
    mode: 'reset',
    slug,
    newPin,
    expectedChallenge: challenge,
    assertion,
  });
}