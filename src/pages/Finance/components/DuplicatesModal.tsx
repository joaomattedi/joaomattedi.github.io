import React, { useState } from 'react';
import {
  Overlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  ModalActions,
  CancelButton,
  SaveButton,
  Checkbox,
} from './styles';
import {
  DupIntro,
  DupList,
  DupGroupCard,
  DupGroupHeader,
  DupQuickActions,
  DupItemRow,
  DupItemMain,
  DupItemMeta,
  SourceTag,
  RemoveHint,
} from './importStyles';
import { DuplicateGroup } from '../import/duplicates';

interface DuplicatesModalProps {
  groups: DuplicateGroup[];
  onConfirm: (keep: Set<string>) => void;
  onBack: () => void;
}

function fmt(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtDate(date: string) {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

export default function DuplicatesModal({ groups, onConfirm, onBack }: DuplicatesModalProps) {
  const [keep, setKeep] = useState(() => new Set(groups.flatMap((g) => g.items.map((i) => i.key))));

  function setGroup(group: DuplicateGroup, keys: string[]) {
    setKeep((prev) => {
      const next = new Set(prev);
      group.items.forEach((i) => next.delete(i.key));
      keys.forEach((k) => next.add(k));
      return next;
    });
  }

  function toggle(group: DuplicateGroup, key: string) {
    const kept = group.items.filter((i) => keep.has(i.key)).map((i) => i.key);
    if (keep.has(key)) {
      if (kept.length === 1) return; // every group keeps at least one
      setGroup(group, kept.filter((k) => k !== key));
    } else {
      setGroup(group, [...kept, key]);
    }
  }

  const removed = groups.flatMap((g) => g.items).filter((i) => i.source === 'existing' && !keep.has(i.key)).length;
  const skipped = groups.flatMap((g) => g.items).filter((i) => i.source === 'incoming' && !keep.has(i.key)).length;

  return (
    <Overlay style={{ zIndex: 110 }} onClick={(e) => { e.stopPropagation(); onBack(); }}>
      <ModalCard style={{ maxWidth: 560, maxHeight: 'calc(100vh - 2rem)', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Possíveis duplicatas</ModalTitle>
          <ModalCloseButton onClick={onBack}>×</ModalCloseButton>
        </ModalHeader>

        <DupIntro>
          Encontramos lançamentos com o mesmo valor em datas próximas.
          Marque os que devem ficar.
        </DupIntro>

        <DupList>
          {groups.map((group) => {
            const existingKeys = group.items.filter((i) => i.source === 'existing').map((i) => i.key);
            return (
              <DupGroupCard key={group.id}>
                <DupGroupHeader>
                  <strong>{fmt(group.items[0].amount)}</strong>
                  <DupQuickActions>
                    <button type="button" onClick={() => setGroup(group, group.items.map((i) => i.key))}>
                      Manter todas
                    </button>
                    {existingKeys.length > 0 ? (
                      <button type="button" onClick={() => setGroup(group, existingKeys)}>Só a do app</button>
                    ) : (
                      <button type="button" onClick={() => setGroup(group, [group.items[0].key])}>Só uma</button>
                    )}
                  </DupQuickActions>
                </DupGroupHeader>

                {group.items.map((item) => {
                  const kept = keep.has(item.key);
                  return (
                    <DupItemRow key={item.key} kept={kept}>
                      <Checkbox checked={kept} onChange={() => toggle(group, item.key)} />
                      <DupItemMain>
                        <span>{item.description}</span>
                        <DupItemMeta>
                          <SourceTag source={item.source}>
                            {item.source === 'existing' ? 'Já no app' : 'Do extrato'}
                          </SourceTag>
                          {fmtDate(item.date)}
                          {item.account && ` · ${item.account}`}
                        </DupItemMeta>
                      </DupItemMain>
                      {!kept && item.source === 'existing' && <RemoveHint>será excluída</RemoveHint>}
                    </DupItemRow>
                  );
                })}
              </DupGroupCard>
            );
          })}
        </DupList>

        {(removed > 0 || skipped > 0) && (
          <DupIntro>
            {skipped > 0 && `${skipped} do extrato não ser${skipped > 1 ? 'ão' : 'á'} importada${skipped > 1 ? 's' : ''}. `}
            {removed > 0 && `${removed} já no app ser${removed > 1 ? 'ão' : 'á'} excluída${removed > 1 ? 's' : ''}.`}
          </DupIntro>
        )}

        <ModalActions>
          <CancelButton type="button" onClick={onBack}>Voltar</CancelButton>
          <SaveButton type="button" onClick={() => onConfirm(keep)}>Continuar importação</SaveButton>
        </ModalActions>
      </ModalCard>
    </Overlay>
  );
}
