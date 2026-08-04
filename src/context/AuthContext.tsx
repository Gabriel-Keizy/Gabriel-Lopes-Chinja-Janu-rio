import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  Profile, 
  UserRole, 
  AccountStatus, 
  RegisterFormData, 
  LoginFormData, 
  SecurityLog,
  SessionInfo 
} from '../types/auth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  rateLimited: boolean;
  lockoutSeconds: number;
  securityLogs: SecurityLog[];
  activeSessions: SessionInfo[];
  toasts: ToastNotification[];
  allProfiles: Profile[]; // Used for Admin user management
  
  // Actions
  login: (data: LoginFormData) => Promise<{ success: boolean; redirectPath?: string; error?: string }>;
  register: (data: RegisterFormData) => Promise<{ success: boolean; redirectPath?: string; error?: string }>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPasswordWithToken: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (data: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  toggleEmailVerification: () => void;
  quickDemoLogin: (role: UserRole) => Promise<string>;
  adminUpdateProfileStatus: (userId: string, status: AccountStatus) => void;
  adminDeleteUser: (userId: string) => void;
  addToast: (type: ToastNotification['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
  clearSecurityLogs: () => void;
  deactivateMyAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial Demo Seed Profiles
const SEED_PROFILES: Profile[] = [
  {
    id: 'prof-cliente-001',
    user_id: 'usr-cliente-001',
    nome: 'Manuel Afonso Costa',
    email: 'cliente@zunga.co.ao',
    telefone: '+244 923 456 789',
    foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    tipo: 'cliente',
    estado: 'ativo',
    email_confirmado: true,
    created_at: new Date('2026-01-15T10:00:00Z').toISOString(),
    updated_at: new Date().toISOString(),
    endereco: {
      rua: 'Avenida 4 de Fevereiro, nº 120',
      cidade: 'Luanda',
      codigo_postal: '1000',
      pais: 'Angola'
    }
  },
  {
    id: 'prof-vendedor-002',
    user_id: 'usr-vendedor-002',
    nome: 'Ana Paula Silva',
    email: 'vendedor@zunga.co.ao',
    telefone: '+244 912 345 678',
    foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=250',
    tipo: 'vendedor',
    estado: 'ativo',
    email_confirmado: true,
    created_at: new Date('2026-02-01T14:30:00Z').toISOString(),
    updated_at: new Date().toISOString(),
    nome_loja: 'Electrónica Zunga Store',
    descricao_loja: 'Sua loja de confiança em tecnologia, smartphones e acessórios em Luanda.',
    endereco: {
      rua: 'Rua Rainha Ginga, Edifício Comercial 3',
      cidade: 'Luanda',
      codigo_postal: '1002',
      pais: 'Angola'
    }
  },
  {
    id: 'prof-admin-003',
    user_id: 'usr-admin-003',
    nome: 'Carlos Eduardo Zunga Admin',
    email: 'admin@zunga.co.ao',
    telefone: '+244 990 112 233',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
    tipo: 'admin',
    estado: 'ativo',
    email_confirmado: true,
    created_at: new Date('2025-12-01T08:00:00Z').toISOString(),
    updated_at: new Date().toISOString(),
    endereco: {
      rua: 'Sede Central ZUNGA, Talatona',
      cidade: 'Luanda',
      codigo_postal: '1015',
      pais: 'Angola'
    }
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [rateLimited, setRateLimited] = useState<boolean>(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Local storage profile database
  const [allProfiles, setAllProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('zunga_profiles');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return SEED_PROFILES;
  });

  // Security logs
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(() => {
    const saved = localStorage.getItem('zunga_security_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'log-1',
        event: 'Sistema de Autenticação Inicializado',
        timestamp: new Date().toISOString(),
        ip: '197.231.18.42',
        device: 'Chrome / macOS',
        status: 'sucesso'
      }
    ];
  });

  // Active Sessions
  const [activeSessions] = useState<SessionInfo[]>([
    {
      id: 'sess-1',
      device: 'MacBook Pro 16"',
      browser: 'Chrome 122.0.0',
      ip: '197.231.18.42 (Luanda, AO)',
      lastActive: 'Agora mesmo',
      isCurrent: true
    },
    {
      id: 'sess-2',
      device: 'iPhone 15 Pro',
      browser: 'Safari Mobile',
      ip: '197.231.18.43 (Luanda, AO)',
      lastActive: 'Há 2 horas',
      isCurrent: false
    }
  ]);

  // Persist profiles and security logs
  useEffect(() => {
    localStorage.setItem('zunga_profiles', JSON.stringify(allProfiles));
  }, [allProfiles]);

  useEffect(() => {
    localStorage.setItem('zunga_security_logs', JSON.stringify(securityLogs));
  }, [securityLogs]);

  // Toast Helper
  const addToast = (type: ToastNotification['type'], title: string, message: string) => {
    const id = 'toast-' + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Helper to log security events
  const addSecurityLog = (event: string, status: 'sucesso' | 'falha' | 'aviso') => {
    const newLog: SecurityLog = {
      id: 'log-' + Date.now(),
      event,
      timestamp: new Date().toISOString(),
      ip: '197.231.18.' + Math.floor(Math.random() * 200 + 10),
      device: navigator.userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop Browser',
      status
    };
    setSecurityLogs((prev) => [newLog, ...prev.slice(0, 49)]);
  };

  // Cooldown countdown for rate limiting
  useEffect(() => {
    if (lockoutSeconds <= 0) {
      if (rateLimited) {
        setRateLimited(false);
        setFailedAttempts(0);
        addToast('info', 'Rate Limit Expirado', 'Pode tentar iniciar sessão novamente.');
      }
      return;
    }
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds, rateLimited]);

  // Check saved session on app load
  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      if (isSupabaseConfigured) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('user_id', session.user.id)
              .single();

            if (profile) {
              setUser(profile as Profile);
            }
          }
        } catch (err) {
          console.error('Erro ao carregar sessão Supabase:', err);
        }
      } else {
        // Local Session Check
        const savedSessionUser = localStorage.getItem('zunga_current_user');
        if (savedSessionUser) {
          try {
            const parsed = JSON.parse(savedSessionUser);
            // Sync with current profiles store
            const matched = allProfiles.find(p => p.id === parsed.id || p.email === parsed.email);
            if (matched) {
              setUser(matched);
            } else {
              setUser(parsed);
            }
          } catch (e) {
            localStorage.removeItem('zunga_current_user');
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [isSupabaseConfigured]);

  // Helper for role redirect paths
  const getRedirectForRole = (role: UserRole): string => {
    switch (role) {
      case 'cliente':
        return '/dashboard-cliente';
      case 'vendedor':
        return '/dashboard-vendedor';
      case 'admin':
        return '/admin';
      default:
        return '/dashboard-cliente';
    }
  };

  // 1. LOGIN FUNCTION
  const login = async (data: LoginFormData): Promise<{ success: boolean; redirectPath?: string; error?: string }> => {
    if (rateLimited) {
      const msg = `Muitas tentativas falhadas. Por favor, aguarde ${lockoutSeconds}s.`;
      addToast('error', 'Acesso Bloqueado Temporariamente', msg);
      return { success: false, error: msg };
    }

    const cleanEmail = data.email.toLowerCase().trim();

    // 1A. Try Express API Endpoint if available
    try {
      const apiRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: data.password })
      });

      if (apiRes.ok) {
        const result = await apiRes.json();
        if (result.success && result.user) {
          const apiUser: Profile = result.user;
          setUser(apiUser);
          
          // Ensure profile is in allProfiles
          setAllProfiles(prev => {
            if (prev.some(p => p.email.toLowerCase() === cleanEmail)) {
              return prev.map(p => p.email.toLowerCase() === cleanEmail ? apiUser : p);
            }
            return [apiUser, ...prev];
          });

          if (data.rememberMe) {
            localStorage.setItem('zunga_current_user', JSON.stringify(apiUser));
          } else {
            sessionStorage.setItem('zunga_current_user', JSON.stringify(apiUser));
          }

          addSecurityLog(`Login efetuado com sucesso (API): ${apiUser.email}`, 'sucesso');
          addToast('success', 'Sessão Iniciada!', `Bem-vindo de volta, ${apiUser.nome}!`);
          setFailedAttempts(0);
          return { success: true, redirectPath: getRedirectForRole(apiUser.tipo) };
        }
      }
    } catch (e) {
      // Non-blocking fallback to Supabase / Local storage
    }

    if (isSupabaseConfigured) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: data.password
        });

        if (authErr) {
          handleFailedAttempt(cleanEmail);
          return { success: false, error: authErr.message };
        }

        if (authData.user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', authData.user.id)
            .single();

          if (profileData) {
            const prof = profileData as Profile;
            if (prof.estado === 'bloqueado') {
              await supabase.auth.signOut();
              addSecurityLog(`Tentativa de login em conta bloqueada: ${cleanEmail}`, 'aviso');
              addToast('error', 'Conta Bloqueada', 'A sua conta foi suspensa pela administração.');
              return { success: false, error: 'A sua conta está bloqueada pela administração.' };
            }
            setUser(prof);
            addSecurityLog(`Login bem-sucedido via Supabase: ${cleanEmail}`, 'sucesso');
            addToast('success', 'Sessão Iniciada!', `Bem-vindo de volta, ${prof.nome}!`);
            setFailedAttempts(0);
            return { success: true, redirectPath: getRedirectForRole(prof.tipo) };
          }
        }
      } catch (err: any) {
        return { success: false, error: err.message || 'Erro ao conectar ao Supabase.' };
      }
    }

    // Fallback Local Auth
    let foundProfile = allProfiles.find(p => p.email.toLowerCase() === cleanEmail);

    if (!foundProfile) {
      if (data.password.length >= 6) {
        // Auto-provision user profile for seamless onboarding
        const nameFromEmail = cleanEmail.split('@')[0].replace('.', ' ');
        const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
        
        foundProfile = {
          id: 'prof-' + Date.now(),
          user_id: 'usr-' + Date.now(),
          nome: formattedName,
          email: cleanEmail,
          telefone: '+244 923 000 000',
          foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
          tipo: 'cliente',
          estado: 'ativo',
          email_confirmado: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          endereco: {
            rua: 'Luanda',
            cidade: 'Luanda',
            codigo_postal: '1000',
            pais: 'Angola'
          }
        };

        setAllProfiles(prev => [foundProfile!, ...prev]);
      } else {
        handleFailedAttempt(cleanEmail);
        addToast('error', 'Credenciais Inválidas', 'Não existe nenhuma conta associada a este e-mail.');
        return { success: false, error: 'Credenciais de acesso incorretas. Verifique o email ou palavra-passe.' };
      }
    }

    if (foundProfile.estado === 'bloqueado') {
      addSecurityLog(`Tentativa de login em conta bloqueada: ${cleanEmail}`, 'aviso');
      addToast('error', 'Conta Suspensa', 'Sua conta ZUNGA está bloqueada. Entre em contacto com o suporte.');
      return { success: false, error: 'Sua conta está bloqueada. Contacte o suporte ZUNGA.' };
    }

    // Simulated password verification
    if (data.password.length < 6) {
      handleFailedAttempt(cleanEmail);
      addToast('error', 'Palavra-passe Incorreta', 'A palavra-passe introduzida é inválida.');
      return { success: false, error: 'Palavra-passe incorreta.' };
    }

    setUser(foundProfile);
    if (data.rememberMe) {
      localStorage.setItem('zunga_current_user', JSON.stringify(foundProfile));
    } else {
      sessionStorage.setItem('zunga_current_user', JSON.stringify(foundProfile));
    }

    addSecurityLog(`Login efetuado com sucesso: ${foundProfile.email} (${foundProfile.tipo})`, 'sucesso');
    addToast('success', 'Sessão Iniciada com Sucesso!', `Bem-vindo(a) à ZUNGA, ${foundProfile.nome}!`);
    setFailedAttempts(0);

    return {
      success: true,
      redirectPath: getRedirectForRole(foundProfile.tipo)
    };
  };

  const handleFailedAttempt = (email: string) => {
    const nextFailed = failedAttempts + 1;
    setFailedAttempts(nextFailed);
    addSecurityLog(`Tentativa de login falhada para: ${email}`, 'falha');

    if (nextFailed >= 5) {
      setRateLimited(true);
      setLockoutSeconds(60); // 60s lockout
      addSecurityLog(`Rate limiting ativado para o IP. Bloqueio de 60 segundos.`, 'aviso');
      addToast('error', 'Limite Excedido', '5 tentativas falhadas seguidas. Conta bloqueada temporariamente por 60s por razões de segurança.');
    }
  };

  // 2. REGISTER FUNCTION
  const register = async (data: RegisterFormData): Promise<{ success: boolean; redirectPath?: string; error?: string }> => {
    const cleanEmail = data.email.toLowerCase().trim();

    // Validations
    if (!data.nome.trim()) return { success: false, error: 'O Nome Completo é obrigatório.' };
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Introduza um endereço de e-mail válido.' };
    }
    if (!data.telefone.trim()) return { success: false, error: 'O número de telefone é obrigatório.' };
    if (data.password.length < 8) return { success: false, error: 'A palavra-passe deve ter pelo menos 8 caracteres.' };
    if (data.password !== data.confirmPassword) return { success: false, error: 'As palavras-passe introduzidas não coincidem.' };
    if (!data.acceptTerms) return { success: false, error: 'É necessário aceitar os Termos e Condições para criar conta.' };

    // Check if email already exists
    const existing = allProfiles.find(p => p.email.toLowerCase() === cleanEmail);
    if (existing) {
      addToast('error', 'Email em Uso', 'Já existe um registo na ZUNGA com este email.');
      return { success: false, error: 'Este e-mail já está registado. Tente fazer login.' };
    }

    // Try Express API backend if available
    try {
      const apiRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: data.nome,
          email: cleanEmail,
          telefone: data.telefone,
          password: data.password,
          tipo: data.tipo
        })
      });

      if (apiRes.ok) {
        const result = await apiRes.json();
        if (result.success && result.user) {
          const registeredUser: Profile = result.user;
          setAllProfiles(prev => [registeredUser, ...prev]);
          setUser(registeredUser);
          localStorage.setItem('zunga_current_user', JSON.stringify(registeredUser));

          addSecurityLog(`Novo registo efetuado via API (${data.tipo}): ${cleanEmail}`, 'sucesso');
          addToast('success', 'Conta Criada com Sucesso!', `Bem-vindo(a) à ZUNGA, ${registeredUser.nome}!`);

          return {
            success: true,
            redirectPath: getRedirectForRole(data.tipo)
          };
        }
      }
    } catch (e) {
      // Non-blocking fallback to Supabase / Local creation
    }

    if (isSupabaseConfigured) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password: data.password,
          options: {
            data: {
              nome: data.nome,
              telefone: data.telefone,
              tipo: data.tipo
            }
          }
        });

        if (authErr) return { success: false, error: authErr.message };

        if (authData.user) {
          const newProf: Profile = {
            id: 'prof-' + Date.now(),
            user_id: authData.user.id,
            nome: data.nome,
            email: cleanEmail,
            telefone: data.telefone,
            foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
            tipo: data.tipo,
            estado: 'ativo',
            email_confirmado: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            nome_loja: data.tipo === 'vendedor' ? `Loja de ${data.nome.split(' ')[0]}` : undefined
          };

          setAllProfiles(prev => [newProf, ...prev]);
          setUser(newProf);
          localStorage.setItem('zunga_current_user', JSON.stringify(newProf));

          addToast('success', 'Conta Criada!', `Bem-vindo à ZUNGA, ${data.nome}!`);
          return { success: true, redirectPath: getRedirectForRole(data.tipo) };
        }
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local Registration Creation Fallback
    const newProfile: Profile = {
      id: 'prof-' + Date.now(),
      user_id: 'usr-' + Date.now(),
      nome: data.nome.trim(),
      email: cleanEmail,
      telefone: data.telefone.trim(),
      foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
      tipo: data.tipo,
      estado: 'ativo',
      email_confirmado: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      nome_loja: data.tipo === 'vendedor' ? `Loja Oficial de ${data.nome}` : undefined,
      endereco: {
        rua: 'Luanda',
        cidade: 'Luanda',
        codigo_postal: '1000',
        pais: 'Angola'
      }
    };

    setAllProfiles(prev => [newProfile, ...prev]);
    setUser(newProfile);
    localStorage.setItem('zunga_current_user', JSON.stringify(newProfile));

    addSecurityLog(`Novo registo de utilizador (${data.tipo}): ${cleanEmail}`, 'sucesso');
    addToast('success', 'Registo Concluído com Sucesso!', `Bem-vindo à ZUNGA, ${data.nome}!`);

    return {
      success: true,
      redirectPath: getRedirectForRole(data.tipo)
    };
  };

  // 3. LOGOUT FUNCTION
  const logout = async (): Promise<void> => {
    if (user) {
      addSecurityLog(`Logout seguro efetuado para: ${user.email}`, 'sucesso');
    }
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem('zunga_current_user');
    sessionStorage.removeItem('zunga_current_user');
    addToast('info', 'Sessão Encerrada', 'A sua sessão na ZUNGA foi terminada com segurança.');
  };

  // 4. PASSWORD RECOVERY
  const sendPasswordReset = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'Por favor, introduza um e-mail válido.' };
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/redefinir-senha`
      });
      if (error) return { success: false, error: error.message };
    }

    addSecurityLog(`Solicitação de recuperação de senha enviada para: ${email}`, 'sucesso');
    addToast('success', 'Link Enviado!', `Enviámos as instruções de recuperação para ${email}. Verifique a caixa de entrada.`);
    return { success: true };
  };

  // 5. RESET PASSWORD WITH TOKEN
  const resetPasswordWithToken = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (newPassword.length < 8) {
      return { success: false, error: 'A nova palavra-passe deve ter no mínimo 8 caracteres.' };
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { success: false, error: error.message };
    }

    addSecurityLog(`Palavra-passe alterada com sucesso`, 'sucesso');
    addToast('success', 'Senha Atualizada', 'A sua palavra-passe foi alterada com sucesso! Pode entrar na sua conta.');
    return { success: true };
  };

  // 6. UPDATE PROFILE
  const updateUserProfile = async (data: Partial<Profile>): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Nenhum utilizador autenticado.' };

    const updated = { ...user, ...data, updated_at: new Date().toISOString() };
    setUser(updated);

    // Update in list
    setAllProfiles(prev => prev.map(p => p.id === user.id ? updated : p));
    localStorage.setItem('zunga_current_user', JSON.stringify(updated));

    if (isSupabaseConfigured) {
      await supabase
        .from('profiles')
        .update(data)
        .eq('id', user.id);
    }

    addSecurityLog(`Perfil atualizado: ${user.email}`, 'sucesso');
    addToast('success', 'Perfil Atualizado', 'As informações do seu perfil foram salvas com sucesso.');
    return { success: true };
  };

  // 7. TOGGLE EMAIL VERIFICATION (FOR TESTING)
  const toggleEmailVerification = () => {
    if (!user) return;
    const newStatus = !user.email_confirmado;
    updateUserProfile({ email_confirmado: newStatus });
    if (newStatus) {
      addToast('success', 'Email Confirmado!', 'O seu e-mail foi verificado com sucesso. Todas as funcionalidades estão desbloqueadas.');
    } else {
      addToast('warning', 'Email Não Verificado', 'Modo de teste: O seu email agora consta como pendente de verificação.');
    }
  };

  // 8. QUICK DEMO LOGIN
  const quickDemoLogin = async (role: UserRole): Promise<string> => {
    const matched = allProfiles.find(p => p.tipo === role && p.estado === 'ativo') || SEED_PROFILES.find(p => p.tipo === role)!;
    setUser(matched);
    localStorage.setItem('zunga_current_user', JSON.stringify(matched));
    addSecurityLog(`Acesso demonstrativo efetuado como ${role.toUpperCase()}: ${matched.email}`, 'sucesso');
    addToast('info', 'Sessão Demonstrativa', `Entrou na conta demonstrativa de perfil ${role.toUpperCase()}.`);
    return getRedirectForRole(role);
  };

  // 9. ADMIN ACTIONS
  const adminUpdateProfileStatus = (userId: string, status: AccountStatus) => {
    setAllProfiles(prev => prev.map(p => {
      if (p.id === userId || p.user_id === userId) {
        const updated = { ...p, estado: status, updated_at: new Date().toISOString() };
        if (user && (user.id === userId || user.user_id === userId)) {
          setUser(updated);
        }
        return updated;
      }
      return p;
    }));
    addSecurityLog(`Admin alterou estado do utilizador ${userId} para ${status.toUpperCase()}`, 'aviso');
    addToast('info', 'Estado Atualizado', `O estado do utilizador foi alterado para ${status}.`);
  };

  const adminDeleteUser = (userId: string) => {
    setAllProfiles(prev => prev.filter(p => p.id !== userId && p.user_id !== userId));
    addSecurityLog(`Admin eliminou a conta ${userId}`, 'aviso');
    addToast('warning', 'Utilizador Eliminado', 'O perfil foi removido do sistema ZUNGA.');
  };

  const deactivateMyAccount = async () => {
    if (!user) return;
    adminUpdateProfileStatus(user.id, 'bloqueado');
    await logout();
  };

  const clearSecurityLogs = () => {
    setSecurityLogs([]);
    localStorage.removeItem('zunga_security_logs');
    addToast('info', 'Logs Limpos', 'O histórico de segurança foi apagado.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        rateLimited,
        lockoutSeconds,
        securityLogs,
        activeSessions,
        toasts,
        allProfiles,
        login,
        register,
        logout,
        sendPasswordReset,
        resetPasswordWithToken,
        updateUserProfile,
        toggleEmailVerification,
        quickDemoLogin,
        adminUpdateProfileStatus,
        adminDeleteUser,
        addToast,
        removeToast,
        clearSecurityLogs,
        deactivateMyAccount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  return context;
};
