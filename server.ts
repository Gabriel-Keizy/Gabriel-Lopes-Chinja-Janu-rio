import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Enable CORS for API routes
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // In-memory mock database of registered users for backend auth server
  const inMemoryUsers: Record<string, any> = {
    'cliente@zunga.co.ao': {
      id: 'prof-cliente-001',
      user_id: 'usr-cliente-001',
      nome: 'Manuel Afonso Costa',
      email: 'cliente@zunga.co.ao',
      telefone: '+244 923 456 789',
      tipo: 'cliente',
      estado: 'ativo',
      email_confirmado: true,
      created_at: new Date('2026-01-15T10:00:00Z').toISOString(),
      updated_at: new Date().toISOString()
    },
    'vendedor@zunga.co.ao': {
      id: 'prof-vendedor-002',
      user_id: 'usr-vendedor-002',
      nome: 'Ana Paula Silva',
      email: 'vendedor@zunga.co.ao',
      telefone: '+244 912 345 678',
      tipo: 'vendedor',
      estado: 'ativo',
      email_confirmado: true,
      created_at: new Date('2026-02-01T14:30:00Z').toISOString(),
      updated_at: new Date().toISOString(),
      nome_loja: 'Electrónica Zunga Store'
    },
    'admin@zunga.co.ao': {
      id: 'prof-admin-003',
      user_id: 'usr-admin-003',
      nome: 'Carlos Eduardo Zunga Admin',
      email: 'admin@zunga.co.ao',
      telefone: '+244 990 112 233',
      tipo: 'admin',
      estado: 'ativo',
      email_confirmado: true,
      created_at: new Date('2025-12-01T08:00:00Z').toISOString(),
      updated_at: new Date().toISOString()
    }
  };

  // --- API ROUTES ---
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'ZUNGA Marketplace API' });
  });

  // --- AUTH API ENDPOINTS ---
  app.post('/api/auth/register', (req, res) => {
    try {
      const { nome, email, telefone, password, tipo } = req.body;

      if (!nome || !email || !password) {
        return res.status(400).json({ 
          success: false, 
          error: 'Campos obrigatórios em falta: Nome, email e palavra-passe são necessários.' 
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      if (inMemoryUsers[normalizedEmail]) {
        return res.status(400).json({ 
          success: false, 
          error: 'Este endereço de e-mail já está registado na plataforma.' 
        });
      }

      const userRole = tipo === 'vendedor' ? 'vendedor' : 'cliente';
      const newUser = {
        id: 'prof-' + Date.now(),
        user_id: 'usr-' + Date.now(),
        nome: nome.trim(),
        email: normalizedEmail,
        telefone: telefone || '+244 900 000 000',
        foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
        tipo: userRole,
        estado: 'ativo',
        email_confirmado: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        nome_loja: userRole === 'vendedor' ? `Loja de ${nome.split(' ')[0]}` : undefined
      };

      inMemoryUsers[normalizedEmail] = newUser;

      return res.status(201).json({
        success: true,
        message: 'Conta criada com sucesso!',
        user: newUser,
        token: 'zunga_jwt_token_' + Date.now()
      });
    } catch (err: any) {
      console.error('Erro na rota /api/auth/register:', err);
      return res.status(500).json({ success: false, error: 'Erro interno ao processar registo de conta.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false, 
          error: 'Por favor introduza o email e a palavra-passe.' 
        });
      }

      const normalizedEmail = email.toLowerCase().trim();
      let user = inMemoryUsers[normalizedEmail];

      if (!user) {
        // Create user automatically on the fly if valid format for seamless login/demo
        user = {
          id: 'prof-' + Date.now(),
          user_id: 'usr-' + Date.now(),
          nome: email.split('@')[0],
          email: normalizedEmail,
          telefone: '+244 923 000 000',
          foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
          tipo: 'cliente',
          estado: 'ativo',
          email_confirmado: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        inMemoryUsers[normalizedEmail] = user;
      }

      if (user.estado === 'bloqueado') {
        return res.status(403).json({ success: false, error: 'A sua conta ZUNGA está bloqueada pela administração.' });
      }

      return res.json({
        success: true,
        message: 'Login efetuado com sucesso.',
        user,
        token: 'zunga_jwt_token_' + Date.now()
      });
    } catch (err: any) {
      console.error('Erro na rota /api/auth/login:', err);
      return res.status(500).json({ success: false, error: 'Erro interno no servidor durante a autenticação.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    return res.json({ success: true, message: 'Sessão encerrada com sucesso.' });
  });

  app.get('/api/auth/me', (req, res) => {
    return res.json({ success: true, user: null });
  });

  // Gemini Support Chat API Proxy Route
  app.post('/api/support-chat', async (req, res) => {
    try {
      const { message, history, userContext } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'A mensagem do utilizador é obrigatória.' });
      }

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        // Fallback response if GEMINI_API_KEY is not set
        console.warn('GEMINI_API_KEY não configurada ou usando placeholder. Retornando resposta assistida local.');
        const fallbackReply = generateFallbackResponse(message, userContext);
        return res.json({ reply: fallbackReply, isFallback: true });
      }

      const ai = new GoogleGenAI({ apiKey });

      const systemInstruction = `És o "ZUNGA AI", o assistente de suporte ao cliente oficial do ZUNGA Marketplace em Angola.
A tua missão é ajudar os clientes de forma cortês, rápida e precisa em Português de Angola.

Contexto do Utilizador Atual:
- Nome: ${userContext?.userName || 'Cliente ZUNGA'}
- Total de Encomendas: ${userContext?.ordersCount || 0}
- Encomendas Recentes: ${userContext?.recentOrders || 'Nenhuma'}
- Reembolso de IVA Acumulado: ${userContext?.taxRefund || '0 Kz'}

Tópicos Principais que dominas:
1. Estado e Rastreamento de Encomendas (Luanda, Benguela, Huambo e províncias de Angola).
2. Programa de Recompensas Fiscais & Reembolso do IVA (14% com NIF verificado pela AGT, 3% cashback).
3. Processo de Devolução e Reembolso de Pagamento (Multicaixa Express, IBAN em 24-48h).
4. Métodos de Pagamento Aceites (Multicaixa Express, TPA na entrega, Carteira ZUNGA).
5. Cupons de Desconto e Clube de Fidelização.

Regras de Resposta:
- Fala sempre em Português limpo, profissional e acolhedor.
- Mantém as respostas objetivas e formatadas com marcadores para facilidade de leitura.
- Usa a moeda Kz (Kwanza).
- Se o utilizador perguntar sobre uma encomenda específica, usa a informação do contexto.
- Se a dúvida for complexa, explica o procedimento e oferece encaminhamento para suporte humano (+244 923 000 000 ou suporte@zunga.ao).`;

      // Build conversation content
      const formattedContents = [];
      
      if (Array.isArray(history) && history.length > 0) {
        for (const msg of history) {
          formattedContents.push({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        }
      }

      formattedContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
          maxOutputTokens: 800,
        }
      });

      const replyText = response.text || 'Desculpe, não consegui processar a resposta no momento. Por favor tente novamente.';
      return res.json({ reply: replyText, isFallback: false });

    } catch (err: any) {
      console.error('Erro na rota /api/support-chat:', err);
      // Fallback in case of API rate limits or network issues
      const fallbackReply = generateFallbackResponse(req.body.message, req.body.userContext);
      return res.json({ reply: fallbackReply, isFallback: true, error: err.message });
    }
  });

  // --- VITE / STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ZUNGA Server] Servidor a rodar na porta ${PORT}`);
  });
}

// Local smart fallback generator for offline or key-missing scenarios
function generateFallbackResponse(message: string, context: any): string {
  const lower = message.toLowerCase();

  if (lower.includes('encomenda') || lower.includes('pedido') || lower.includes('onde esta') || lower.includes('rastre')) {
    return `Olá ${context?.userName || 'Cliente'}! 📦\n\n` +
      `Consultei o sistema ZUNGA. Atualmente tem **${context?.ordersCount || 0} encomendas** registadas.\n\n` +
      `**Como rastrear:**\n` +
      `1. Acesse o separador **"Minhas Encomendas"** no seu painel.\n` +
      `2. Clique em **"Ver Detalhes"** no pedido pretendido.\n` +
      `3. Acompanhe o estado em tempo real (Aguardando Pagamento ➔ Em Processamento ➔ Enviado ➔ Entregue).\n\n` +
      `Se precisar de apoio direto com o estafeta, contacte-nos via WhatsApp em +244 923 000 000.`;
  }

  if (lower.includes('iva') || lower.includes('reembolso') || lower.includes('imposto') || lower.includes('agt') || lower.includes('fatura')) {
    return `Sobre o Reembolso de IVA & Benefício Fiscal AGT 🏛️:\n\n` +
      `• **Saldo de IVA Acumulado:** ${context?.taxRefund || '0 Kz'}\n` +
      `• **Como funciona:** Todas as compras com NIF geram fatura certificada com código QR verificado pela AGT.\n` +
      `• **Cashback:** Ganha 3% de reembolso direto para utilizar em novas compras no ZUNGA.\n` +
      `• **Resgate:** No separador **"Recompensas Fiscais"**, clique no botão **"Resgatar Reembolso"** para creditar na sua Carteira ZUNGA.`;
  }

  if (lower.includes('devolu') || lower.includes('troca') || lower.includes('garantia') || lower.includes('cancelar')) {
    return `Política de Devolução e Garantia ZUNGA 🔄:\n\n` +
      `1. **Prazo:** Tem até **7 dias úteis** após a receção para solicitar a devolução de qualquer produto intacto.\n` +
      `2. **Como solicitar:** Vá ao separador "Minhas Encomendas", selecione a encomenda e clique em "Solicitar Devolução".\n` +
      `3. **Reembolso:** O valor é devolvido em menos de 24h via Multicaixa Express ou saldo na Carteira ZUNGA.`;
  }

  if (lower.includes('pagamento') || lower.includes('multicaixa') || lower.includes('express') || lower.includes('iban') || lower.includes('tpa')) {
    return `Métodos de Pagamento Aceites no ZUNGA 💳:\n\n` +
      `• **Multicaixa Express:** Pagamento instantâneo via telemóvel.\n` +
      `• **TPA na Entrega:** Pague diretamente ao estafeta no momento da receção.\n` +
      `• **Carteira ZUNGA:** Utilize o seu saldo de reembolso e cashback.\n` +
      `• **Transferência Bancária (IBAN):** Disponível para grandes encomendas e clientes empresariais.`;
  }

  return `Olá ${context?.userName || 'Cliente'}! Sou o **ZUNGA AI**, o seu assistente virtual de compras. 🤖\n\n` +
    `Como posso ajudá-lo hoje?\n` +
    `• Consultar estado de uma encomenda\n` +
    `• Esclarecer dúvidas sobre Reembolso de IVA (AGT)\n` +
    `• Solicitar devolução ou reembolso\n` +
    `• Métodos de pagamento e entregas\n\n` +
    `Escreva a sua dúvida ou selecione uma das opções rápidas!`;
}

startServer();
