import React from 'react';
import {
  Screen, Card, Badge, Title, Subtitle, Email, PrimaryButton,
} from './styles';

interface Props {
  email: string | null;
  onSignOut: () => Promise<void>;
}

export default function NoAccess({ email, onSignOut }: Props) {
  return (
    <Screen>
      <Card>
        <Badge tone="danger">!</Badge>
        <Title>Sem acesso</Title>
        <Subtitle>
          Esta conta ainda não tem acesso a nenhuma área. Peça para o administrador liberar o seu e-mail.
        </Subtitle>
        {email && <Email title={email}>{email}</Email>}
        <PrimaryButton type="button" onClick={onSignOut}>Sair e usar outra conta</PrimaryButton>
      </Card>
    </Screen>
  );
}
