"use client";

import { useId, useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { pluralize } from "@/lib/format";

export type PlaylistFormValues = {
  name: string;
  description: string;
  isPublic: boolean;
};

type PlaylistFormProps = {
  defaultName: string;
  trackCount: number;
  isSubmitting: boolean;
  onSubmit: (values: PlaylistFormValues) => void;
};

const MAX_NAME_LENGTH = 100;

export const PlaylistForm = ({ defaultName, trackCount, isSubmitting, onSubmit }: PlaylistFormProps) => {
  const nameId = useId();
  const descriptionId = useId();
  const publicId = useId();
  const [name, setName] = useState(defaultName);
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const isValid = name.trim().length > 0 && trackCount > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid || isSubmitting) return;
    onSubmit({ name: name.trim(), description: description.trim(), isPublic });
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Field>
        <Label htmlFor={nameId}>Nome da playlist</Label>
        <Input
          id={nameId}
          value={name}
          maxLength={MAX_NAME_LENGTH}
          required
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Field>
        <Label htmlFor={descriptionId}>Descrição (opcional)</Label>
        <Input
          id={descriptionId}
          value={description}
          maxLength={300}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      <CheckboxField>
        <input
          id={publicId}
          type="checkbox"
          checked={isPublic}
          onChange={(event) => setIsPublic(event.target.checked)}
        />
        <label htmlFor={publicId}>Playlist pública</label>
      </CheckboxField>
      <Button type="submit" disabled={!isValid || isSubmitting}>
        {isSubmitting ? "Criando playlist..." : `Criar playlist com ${pluralize(trackCount, "faixa", "faixas")}`}
      </Button>
    </Form>
  );
};

const Form = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing(4)};
  align-items: end;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(1.5)};
`;

const Label = styled.label`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Input = styled.input`
  padding: ${({ theme }) => `${theme.spacing(2)} ${theme.spacing(3)}`};
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
`;

const CheckboxField = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};

  input {
    width: 18px;
    height: 18px;
    accent-color: ${({ theme }) => theme.colors.primary};
  }
`;
