import { startRegistration } from '@simplewebauthn/browser';

export async function createSlambookPasskey(slug: string, title: string) {
  const challengeBytes = crypto.getRandomValues(new Uint8Array(32));
  const challenge = btoa(String.fromCharCode(...challengeBytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const userIdBytes = crypto.getRandomValues(new Uint8Array(16));
  const userID = btoa(String.fromCharCode(...userIdBytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const rpID =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'localhost'
      : 'slambook.shashankpandey04.me';

  const credential = await startRegistration({
    optionsJSON: {
      rp: {
        name: 'Slambook',
        id: rpID,
      },
      user: {
        id: userID,
        name: `owner@${slug}`,
        displayName: title || slug,
      },
      challenge,
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },   // ES256
        { alg: -257, type: 'public-key' }, // RS256
      ],
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      timeout: 60000,
    },
  });

  return {
    credential_id: credential.id,
    public_key: credential.response.publicKey ?? credential.response.attestationObject,
    counter: 0,
    transports: credential.response.transports ?? [],
  };
}