import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Screen, Card, Badge, Title, Subtitle, PrimaryButton, ErrorText, Footnote,
} from './styles';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 29.9 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" />
      <path fill="#34A853" d="M6.3 14.7l7 5.1C15 16.1 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2c-7.6 0-14.2 4.5-17.7 11.2-.1 0 0 1.5 0 1.5z" />
      <path fill="#FBBC05" d="M24 46c5.5 0 10.5-1.9 14.3-5l-6.6-5.4C29.6 37.5 26.9 38.5 24 38.5c-5.8 0-10.7-3.9-12.4-9.2l-7 5.4C8 41.5 15.4 46 24 46z" />
      <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-1 3-3.2 5.5-6.1 7l6.6 5.4C40.5 37 44.5 31 44.5 24c0-1.3-.2-2.7-.5-4z" />
    </svg>
  );
}

interface Props {
  onSignIn: () => Promise<void>;
}

// Single entry point for everyone: where the user lands after signing in
// depends only on what their account can access (see PrivateArea.tsx).
export default function Login({ onSignIn }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSignIn() {
    setBusy(true);
    setError('');
    try {
      await onSignIn();
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        console.error(err);
        setError('Não foi possível entrar. Tente de novo.');
      }
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Card>
        <Badge>JM</Badge>
        <Title>Entrar</Title>
        <Subtitle>Use sua conta Google para acessar suas áreas.</Subtitle>
        <PrimaryButton type="button" onClick={handleSignIn} disabled={busy}>
          <GoogleIcon />
          {busy ? 'Entrando...' : 'Entrar com Google'}
        </PrimaryButton>
        {error && <ErrorText>{error}</ErrorText>}
        <Footnote>Acesso apenas para contas autorizadas.</Footnote>
        <Footnote><Link to="/">Voltar para o site</Link></Footnote>
      </Card>
    </Screen>
  );
}
