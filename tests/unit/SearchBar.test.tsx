import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import SearchBar from '../../src/components/SearchBar';

describe('SearchBar', () => {
  it('chama onSearch com a consulta normalizada ao enviar', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('searchbox', { name: 'Nome da cidade' }), '  Recife  ');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('Recife');
  });

  it('orienta a busca vazia, associa a mensagem ao campo e mantém o foco', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', { name: 'Nome da cidade' });
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe o nome de uma cidade para buscar.',
    );
    expect(input).toHaveAttribute('aria-describedby', 'city-search-guidance');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveFocus();
  });

  it('desabilita o botão de busca e sinaliza aria-busy durante o carregamento', () => {
    render(<SearchBar isLoading onSearch={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Buscando…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
