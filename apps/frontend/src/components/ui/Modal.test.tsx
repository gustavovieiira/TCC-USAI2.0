import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

describe('Modal', () => {
  it('é desenhado direto no body, fora do card onde foi chamado (não fica cortado por ele)', () => {
    const { container } = render(
      <div style={{ overflow: 'hidden', transform: 'translateY(0)' }}>
        <Modal titulo="Registrar a entrega" onFechar={() => undefined}>
          <p>Conteúdo</p>
        </Modal>
      </div>,
    );

    const janela = screen.getByRole('dialog', { name: 'Registrar a entrega' });
    expect(container.contains(janela)).toBe(false);
    expect(document.body.contains(janela)).toBe(true);
  });

  it('fecha com Esc, com o botão ✕ e clicando fora, mas não clicando dentro', () => {
    const onFechar = vi.fn();
    render(
      <Modal titulo="Janela" onFechar={onFechar}>
        <p>Conteúdo</p>
      </Modal>,
    );

    fireEvent.click(screen.getByText('Conteúdo'));
    expect(onFechar).not.toHaveBeenCalled();

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));
    fireEvent.click(screen.getByRole('presentation'));
    expect(onFechar).toHaveBeenCalledTimes(3);
  });
});
