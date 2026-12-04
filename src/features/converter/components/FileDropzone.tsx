"use client";

import { useId, useState, type ChangeEvent, type DragEvent } from "react";
import styled from "styled-components";

type FileDropzoneProps = {
  isLoading: boolean;
  onFileSelected: (file: File) => void;
};

export const FileDropzone = ({ isLoading, onFileSelected }: FileDropzoneProps) => {
  const inputId = useId();
  const hintId = useId();
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFileSelected(file);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!isLoading) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isLoading) return;

    const file = event.dataTransfer.files[0];
    if (file) onFileSelected(file);
  };

  return (
    <DropArea
      htmlFor={inputId}
      $isDragging={isDragging}
      $isDisabled={isLoading}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <HiddenInput
        id={inputId}
        type="file"
        accept=".txt,text/plain"
        disabled={isLoading}
        aria-describedby={hintId}
        onChange={handleChange}
      />
      <DropTitle>{isLoading ? "Lendo arquivo..." : "Arraste o .txt do set aqui ou clique para escolher"}</DropTitle>
      <DropHint id={hintId}>
        Exports do rekordbox (Exportar playlist para .txt), histórico do VirtualDJ ou uma lista com uma faixa por linha
        no formato &quot;Artista - Título&quot;.
      </DropHint>
    </DropArea>
  );
};

type DropAreaStyleProps = {
  $isDragging: boolean;
  $isDisabled: boolean;
};

const DropArea = styled.label<DropAreaStyleProps>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
  padding: ${({ theme }) => `${theme.spacing(12)} ${theme.spacing(6)}`};
  border: 2px dashed ${({ theme, $isDragging }) => ($isDragging ? theme.colors.primary : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme, $isDragging }) => ($isDragging ? theme.colors.surfaceAlt : theme.colors.surface)};
  text-align: center;
  cursor: ${({ $isDisabled }) => ($isDisabled ? "progress" : "pointer")};
  transition:
    border-color 0.15s ease,
    background 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.colors.focus};
    outline-offset: 2px;
  }
`;

const HiddenInput = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
`;

const DropTitle = styled.span`
  font-size: 1.1rem;
  font-weight: 600;
`;

const DropHint = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.9rem;
  max-width: 520px;
`;
