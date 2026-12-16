import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/lib/apiClient';
import { getStoredUser } from '@/lib/authStorage';
import { calcularDias, formatCurrency } from '@/lib/format';
import { AvisoResponsabilidade } from '@/features/privacidade/AvisoResponsabilidade';
import { ConversarButton } from '@/features/conversas/ConversarButton';
import { ehServico, sufixoDoValor } from '@/features/itens/anuncio';
import { GerenciarAnuncio } from '@/features/itens/GerenciarAnuncio';
import { IconFoto } from '@/features/itens/ItemCard';
import { buscarItem } from '@/features/itens/itens.api';
import { ItemDTO } from '@/features/itens/itens.types';
import { solicitarLocacao } from '@/features/locacoes/locacoes.api';

function hoje(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ItemDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = getStoredUser();

  const [item, setItem] = useState<ItemDTO | null>(null);
  const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);

  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [finalidade, setFinalidade] = useState('');
  const [erroSolicitacao, setErroSolicitacao] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    buscarItem(id)
      .then(setItem)
      .catch((err) => setErroCarregamento(extractErrorMessage(err)));
  }, [id]);

  if (erroCarregamento) {
    return <p className="text-sm text-carmim-700">{erroCarregamento}</p>;
  }

  if (!item) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const ehDono = user?.id === item.ownerId;
  const dias = calcularDias(dataInicio, dataFim);
  const valorEstimado = dias * item.valorDiaria;

  async function handleSolicitar(event: FormEvent) {
    event.preventDefault();
    if (!item) return;
    setErroSolicitacao(null);
    setIsLoading(true);

    try {
      await solicitarLocacao({
        itemId: item.id,
        dataInicio,
        dataFim,
        finalidade: finalidade.trim() || undefined,
      });
      setSucesso(true);
    } catch (err) {
      setErroSolicitacao(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="aspect-[16/9] w-full overflow-hidden rounded-[18px] bg-paper-line">
        {item.imagens[0] ? (
          <img src={item.imagens[0]} alt={item.titulo} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink/40">
            <IconFoto className="h-12 w-12" />
            <span className="text-sm">Sem foto</span>
          </div>
        )}
      </div>

      <div>
        <span className="font-meta text-xs uppercase tracking-wider text-ink-faint">
          {item.categoria}
        </span>
        <h1 className="font-display text-2xl font-bold text-ink">{item.titulo}</h1>
        <p className="mt-1 font-display text-xl font-bold text-barro-700">
          {formatCurrency(item.valorDiaria)}
          <span className="ml-1 font-sans text-sm font-normal text-ink-soft">
            {sufixoDoValor(item)}
          </span>
        </p>
        {item.proprietario && (
          <p className="mt-1 text-sm text-ink-soft">
            {ehServico(item) ? 'Oferecido por' : 'Anunciado por'}{' '}
            <strong className="text-ink">{item.proprietario.nome}</strong>
            {item.proprietario.apartamento ? ` · Apto ${item.proprietario.apartamento}` : ''}
          </p>
        )}
      </div>

      <Card>
        <h2 className="mb-2 font-display font-semibold text-ink">Descrição</h2>
        <p className="whitespace-pre-line text-sm text-ink-soft">{item.descricao}</p>
      </Card>

      {(item.fabricante ||
        item.modelo ||
        item.numeroSerie ||
        (item.acessorios?.length ?? 0) > 0) && (
        <Card>
          <h2 className="mb-2 font-display font-semibold text-ink">Identificação do bem</h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {[
              ['Fabricante', item.fabricante],
              ['Modelo', item.modelo],
              ['Número de série', item.numeroSerie],
            ]
              .filter(([, valor]) => valor)
              .map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt className="font-meta text-xs uppercase tracking-wide text-ink-faint">
                    {rotulo}
                  </dt>
                  <dd className="text-ink">{valor}</dd>
                </div>
              ))}
          </dl>
          {(item.acessorios?.length ?? 0) > 0 && (
            <>
              <p className="mt-3 text-sm font-semibold text-ink">Acessórios que acompanham</p>
              <ul className="mt-1 list-disc pl-5 text-sm text-ink-soft">
                {item.acessorios!.map((acessorio) => (
                  <li key={acessorio}>{acessorio}</li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}

      {ehDono ? (
        <GerenciarAnuncio
          item={item}
          aoAtualizar={setItem}
          aoRemover={() => navigate('/catalogo', { replace: true })}
        />
      ) : ehServico(item) ? (
        <Card className="flex flex-col gap-4">
          <div>
            <h2 className="font-display font-semibold text-ink">Contratar este serviço</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Fale com {item.proprietario?.nome ?? 'quem presta'} pelo chat e combinem data,
              horário, valor e a forma de pagamento. Tudo é combinado direto entre vocês.
            </p>
          </div>
          <ConversarButton
            usuarioId={item.ownerId}
            nomeDoOutro={item.proprietario?.nome ?? 'quem presta'}
            variant="botao"
          />
          <AvisoResponsabilidade papel="contratante" />
        </Card>
      ) : sucesso ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <p className="font-display font-semibold text-ink">Solicitação enviada!</p>
          <p className="text-sm text-ink-soft">
            O dono do item vai aprovar ou rejeitar o pedido em breve.
          </p>
          <Link
            to="/locacoes"
            className="notch bg-barro-500 px-4 py-2 text-sm font-bold text-ink
              shadow-press hover:bg-barro-700"
          >
            Ver minhas locações
          </Link>
        </Card>
      ) : (
        <Card>
          <h2 className="mb-4 font-display font-semibold text-ink">Solicitar locação</h2>
          <form onSubmit={handleSolicitar} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="dataInicio" className="text-sm font-medium text-ink">
                  De
                </label>
                <input
                  id="dataInicio"
                  type="date"
                  required
                  min={hoje()}
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="min-h-[44px] border border-ink/40 bg-paper-surface px-3 py-2 text-sm
                    text-ink outline-none transition focus:border-ink"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="dataFim" className="text-sm font-medium text-ink">
                  Até
                </label>
                <input
                  id="dataFim"
                  type="date"
                  required
                  min={dataInicio || hoje()}
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="min-h-[44px] border border-ink/40 bg-paper-surface px-3 py-2 text-sm
                    text-ink outline-none transition focus:border-ink"
                />
              </div>
            </div>

            <Textarea
              label="Finalidade do uso (opcional)"
              name="finalidade"
              rows={2}
              maxLength={500}
              placeholder="Ex.: pendurar quadros na sala"
              value={finalidade}
              onChange={(e) => setFinalidade(e.target.value)}
            />

            {dias > 0 && (
              <p className="text-sm text-ink-soft">
                {dias} {dias === 1 ? 'diária' : 'diárias'} ·{' '}
                <span className="font-display font-semibold text-ink">
                  {formatCurrency(valorEstimado)}
                </span>
              </p>
            )}

            {erroSolicitacao && (
              <p role="alert" className="text-sm text-carmim-700">
                {erroSolicitacao}
              </p>
            )}

            <AvisoResponsabilidade papel="locatario" />

            <Button type="submit" isLoading={isLoading} disabled={dias === 0}>
              Solicitar locação
            </Button>
          </form>
        </Card>
      )}

      <button
        onClick={() => navigate(-1)}
        className="text-sm font-semibold text-ink-soft hover:text-ink"
      >
        ← Voltar
      </button>
    </div>
  );
}
