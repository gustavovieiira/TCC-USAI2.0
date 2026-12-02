import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useConversaNotifications } from '@/features/conversas/useConversaNotifications';
import { Logo } from '@/components/ui/Logo';
import { NotificacoesContext, useNotificacoes } from '@/features/notificacoes/useNotificacoes';
import { getStoredUser, homeRouteFor, Papel } from '@/lib/authStorage';
import { linkWhatsAppSuporte, SUPORTE_WHATSAPP_EXIBICAO } from '@/lib/suporte';
import { NotificacoesBell } from './NotificacoesBell';
import { ProfileMenu } from './ProfileMenu';

interface NavItem {
  to: string;
  label: string;
  icon: (props: { className?: string }) => JSX.Element;
}

const MORADOR_NAV: NavItem[] = [
  { to: '/catalogo', label: 'Catálogo', icon: IconCatalogo },
  { to: '/itens/novo', label: 'Publicar', icon: IconPublicar },
  { to: '/locacoes', label: 'Locações', icon: IconLocacoes },
  { to: '/mural', label: 'Mural', icon: IconMural },
  { to: '/conversas', label: 'Conversas', icon: IconConversas },
  { to: '/saques', label: 'Saques', icon: IconSaques },
];

const SINDICO_NAV: NavItem[] = [
  { to: '/sindico', label: 'Síndico', icon: IconSindico },
  { to: '/mural', label: 'Mural', icon: IconMural },
  { to: '/conversas', label: 'Conversas', icon: IconConversas },
  { to: '/saques', label: 'Saques', icon: IconSaques },
];

const ADMIN_NAV: NavItem[] = [{ to: '/admin', label: 'Admin', icon: IconAdmin }];

function navItemsPara(papel?: Papel): NavItem[] {
  if (papel === 'SINDICO') return SINDICO_NAV;
  if (papel === 'ADMIN') return ADMIN_NAV;
  return MORADOR_NAV;
}

export function AppShell() {
  const user = getStoredUser();
  const navItems = navItemsPara(user?.papel);
  const notificacoesAtivas = user?.papel === 'MORADOR' || user?.papel === 'SINDICO';
  const { hasUnread, toast, abrirToast, fecharToast } =
    useConversaNotifications(notificacoesAtivas);
  const navigate = useNavigate();
  const notificacoes = useNotificacoes(!!user);
  const { toast: avisoToast, fecharToast: fecharAviso, marcarComoLida } = notificacoes;

  function abrirAviso() {
    if (!avisoToast) return;
    marcarComoLida(avisoToast.id);
    if (avisoToast.link) void navigate(avisoToast.link);
    fecharAviso();
  }

  return (
    <NotificacoesContext.Provider value={notificacoes}>
      <div className="min-h-screen bg-paper">
        <header className="no-print sticky top-0 z-20 bg-fachada-noite text-fachada-papel">
          <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-3 md:px-6 lg:px-10">
            <NavLink
              to={homeRouteFor(user?.papel)}
              className="-my-2 flex items-center gap-2 py-2 font-display text-xl font-bold text-ink-inverse"
            >
              <Logo altura={30} className="text-ink-inverse" />
            </NavLink>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative px-3 py-2 text-sm font-semibold transition ${
                      isActive ? 'text-fachada-luz' : 'text-ink-inverse-soft hover:text-ink-inverse'
                    }`
                  }
                >
                  {label}
                  {to === '/conversas' && hasUnread && (
                    <span
                      className="absolute right-1 top-1.5 h-2 w-2 rounded-full bg-carmim-500"
                      aria-label="Mensagens não lidas"
                    />
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1">
              <a
                href={linkWhatsAppSuporte('Olá! Preciso de ajuda com a USAI.')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Falar com o suporte pelo WhatsApp"
                title={`Suporte pelo WhatsApp ${SUPORTE_WHATSAPP_EXIBICAO}`}
                className="flex min-h-[44px] items-center gap-1.5 rounded px-2 text-sm font-semibold
                  text-ink-inverse-soft transition hover:bg-ink-inverse/10 hover:text-ink-inverse"
              >
                <IconSuporte className="h-5 w-5" />
                <span className="hidden lg:inline">Suporte</span>
              </a>
              <NotificacoesBell />
              <ProfileMenu user={user} />
            </div>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-68px)] max-w-screen-2xl bg-cortica bg-cortica-grid px-4 pb-24 pt-6 md:px-6 md:pb-10 md:pt-8 lg:px-10">
          <Outlet />
        </main>

        <nav
          className="no-print fixed inset-x-0 bottom-0 z-20 flex items-stretch justify-around border-t
          border-paper-line bg-paper-surface pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex flex-1 flex-col items-center gap-0.5 pb-2 pt-2 text-xs font-semibold
                transition-colors ${isActive ? 'text-ink' : 'text-ink-faint'}`
              }
            >
              {({ isActive }) => (
                <>
                  {/* o item da página atual é uma janela acesa */}
                  <span
                    className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors
                      duration-300 ${isActive ? 'bg-fachada-luz shadow-[0_0_14px_rgb(255_194_75/0.55)]' : ''}`}
                  >
                    <Icon className="h-6 w-6" />
                    {to === '/conversas' && hasUnread && (
                      <span
                        className="absolute right-1.5 top-0.5 h-2 w-2 rounded-full bg-carmim-500"
                        aria-label="Mensagens não lidas"
                      />
                    )}
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {avisoToast && (
          <button
            type="button"
            onClick={abrirAviso}
            className="notch entra fixed right-4 top-20 z-30 max-w-xs border border-paper-line
            bg-paper-surface p-4 text-left shadow-paper-2 transition hover:bg-paper"
          >
            <p className="font-meta text-xs uppercase tracking-wide text-ink-faint">Notificação</p>
            <p className="mt-1 text-sm font-semibold text-ink">{avisoToast.titulo}</p>
            <p className="mt-0.5 text-xs text-ink-soft">{avisoToast.mensagem}</p>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                fecharAviso();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  fecharAviso();
                }
              }}
              className="absolute right-2 top-2 text-ink-faint hover:text-ink"
              aria-label="Fechar notificação"
            >
              ✕
            </span>
          </button>
        )}

        {toast && (
          <button
            type="button"
            onClick={abrirToast}
            className="notch fixed bottom-20 right-4 z-30 max-w-xs border border-paper-line
            bg-paper-surface p-4 text-left shadow-paper-2 transition hover:bg-paper md:bottom-6"
          >
            <p className="font-meta text-xs uppercase tracking-wide text-ink-faint">
              Nova mensagem
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{toast.nome}</p>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                fecharToast();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  fecharToast();
                }
              }}
              className="absolute right-2 top-2 text-ink-faint hover:text-ink"
              aria-label="Fechar notificação"
            >
              ✕
            </span>
          </button>
        )}
      </div>
    </NotificacoesContext.Provider>
  );
}

function IconSuporte({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 13v-1a8 8 0 0116 0v1M4 13h2.5a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm16 0h-2.5a1 1 0 00-1 1v3a1 1 0 001 1H19a1 1 0 001-1v-4zM17 19c0 1.1-2 2-5 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCatalogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4 7h16M4 12h16M4 17h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPublicar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function IconLocacoes({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8 3v4M16 3v4M4 10h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSaques({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 3v12m0 0l-4-4m4 4l4-4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMural({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4 5h16v10H9l-4 4v-4H4V5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 9h8M8 12h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function IconConversas({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M21 11.5a7.5 7.5 0 01-11.4 6.4L4 19l1.1-4A7.5 7.5 0 1121 11.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconSindico({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconAdmin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
