import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  decodeAttestationObject,
  decodeCredentialPublicKey,
  isoCBOR,
  parseAuthenticatorData,
} from '@simplewebauthn/server/helpers';
import {
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from '@simplewebauthn/server';
import { createPublicKey } from 'node:crypto';

type Body =
  | { mode: 'challenge'; slug?: string }
  | {
      mode: 'register';
      slug?: string;
      expectedChallenge?: string;
      registration?: RegistrationResponseJSON;
    }
  | {
      mode: 'unlock';
      slug?: string;
      expectedChallenge?: string;
      assertion?: AuthenticationResponseJSON;
    }
  | {
      mode: 'reset';
      slug?: string;
      newPin?: string;
      expectedChallenge?: string;
      assertion?: AuthenticationResponseJSON;
    };

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function getRpContext(req: NextRequest) {
  const rpID =
    req.nextUrl.hostname === 'localhost' ? 'localhost' : 'slambook.shashankpandey04.me';
  const origin =
    req.headers.get('origin') ??
    (rpID === 'localhost' ? 'http://localhost:3000' : 'https://slambook.shashankpandey04.me');
  return { rpID, origin };
}

function getCosePublicKey(storedKey: string): Uint8Array<ArrayBuffer> {
  const keyBytes = new Uint8Array(Buffer.from(storedKey, 'base64url'));

  try {
    const decodedKey = decodeCredentialPublicKey(keyBytes);
    if (decodedKey instanceof Map && typeof decodedKey.get(3) === 'number') {
      return keyBytes;
    }
  } catch {
    // Older registrations may have stored an SPKI key or attestation object instead.
  }

  try {
    const attestation = decodeAttestationObject(keyBytes);
    const publicKey = parseAuthenticatorData(attestation.get('authData')).credentialPublicKey;
    if (publicKey) return new Uint8Array(publicKey);
  } catch {
    // Fall through to the legacy SPKI format.
  }

  let jwk: { kty?: string; crv?: string; x?: string; y?: string; n?: string; e?: string };
  try {
    jwk = createPublicKey({
      key: Buffer.from(keyBytes),
      format: 'der',
      type: 'spki',
    }).export({ format: 'jwk' });
  } catch {
    throw new Error('Stored passkey public key has an unsupported format.');
  }

  if (jwk.kty === 'EC' && jwk.crv === 'P-256' && jwk.x && jwk.y) {
    return Uint8Array.from(isoCBOR.encode(
      new Map<number, number | Uint8Array>([
        [1, 2],
        [3, -7],
        [-1, 1],
        [-2, new Uint8Array(Buffer.from(jwk.x, 'base64url'))],
        [-3, new Uint8Array(Buffer.from(jwk.y, 'base64url'))],
      ])
    ));
  }

  if (jwk.kty === 'RSA' && jwk.n && jwk.e) {
    return Uint8Array.from(isoCBOR.encode(
      new Map<number, number | Uint8Array>([
        [1, 3],
        [3, -257],
        [-1, new Uint8Array(Buffer.from(jwk.n, 'base64url'))],
        [-2, new Uint8Array(Buffer.from(jwk.e, 'base64url'))],
      ])
    ));
  }

  throw new Error('Stored passkey public key uses an unsupported algorithm.');
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const slug = body.slug?.trim().toLowerCase();
    if (!slug) {
      return NextResponse.json({ error: 'Missing slug.' }, { status: 400 });
    }

    const admin = getAdminClient();
    if (!admin) {
      return NextResponse.json({ error: 'Server recovery is not configured.' }, { status: 500 });
    }

    const { rpID, origin } = getRpContext(req);

    const { data: book } = await admin
      .from('books')
      .select('id, slug')
      .ilike('slug', slug)
      .maybeSingle();

    if (!book) {
      return NextResponse.json({ error: 'Slambook not found.' }, { status: 404 });
    }

    if (body.mode === 'challenge') {
      const challenge = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
      return NextResponse.json({ challenge, rpID });
    }

    if (body.mode === 'register') {
      if (!body.registration || !body.expectedChallenge) {
        return NextResponse.json({ error: 'Missing registration payload.' }, { status: 400 });
      }

      const verification = await verifyRegistrationResponse({
        response: body.registration,
        expectedChallenge: body.expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        requireUserVerification: false,
      });

      if (!verification.verified || !verification.registrationInfo) {
        return NextResponse.json({ error: 'Registration failed.' }, { status: 400 });
      }

      const { credential } = verification.registrationInfo;
      const { error } = await admin.from('book_passkeys').upsert(
        {
          book_id: book.id,
          credential_id: credential.id,
          public_key: Buffer.from(credential.publicKey).toString('base64url'),
          counter: credential.counter,
          transports: body.registration.response.transports ?? null,
        },
        { onConflict: 'credential_id' }
      );

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (!body.assertion || !body.expectedChallenge) {
      return NextResponse.json({ error: 'Missing assertion payload.' }, { status: 400 });
    }

    const { data: passkey } = await admin
      .from('book_passkeys')
      .select('credential_id, public_key, counter, transports')
      .eq('book_id', book.id)
      .eq('credential_id', body.assertion.id)
      .maybeSingle();

    if (!passkey) {
      return NextResponse.json({ error: 'No matching passkey found.' }, { status: 404 });
    }

    const publicKey = getCosePublicKey(passkey.public_key);
    const verification = await verifyAuthenticationResponse({
      response: body.assertion,
      expectedChallenge: body.expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: false,
      credential: {
        id: passkey.credential_id,
        publicKey,
        counter: Number(passkey.counter ?? 0),
        transports: passkey.transports ?? undefined,
      },
    });

    if (!verification.verified) {
      return NextResponse.json({ error: 'Passkey verification failed.' }, { status: 401 });
    }

    await admin
      .from('book_passkeys')
      .update({
        public_key: Buffer.from(publicKey).toString('base64url'),
        counter: verification.authenticationInfo.newCounter,
      })
      .eq('credential_id', passkey.credential_id);

    if (body.mode === 'unlock') {
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const { error } = await admin.from('book_sessions').insert({
        book_id: book.id,
        token,
        expires_at: expiresAt,
      });

      if (error) {
        return NextResponse.json({ error: 'Could not create session.' }, { status: 500 });
      }
      return NextResponse.json({ token });
    }

    const newPin = body.newPin?.trim();
    if (!newPin || !/^\d{4}$/.test(newPin)) {
      return NextResponse.json({ error: 'New PIN must be 4 digits.' }, { status: 400 });
    }

    const { error } = await admin.rpc('reset_book_pin_by_owner', {
      p_slug: book.slug,
      p_new_pin: newPin,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Passkey request failed.' },
      { status: 400 }
    );
  }
}