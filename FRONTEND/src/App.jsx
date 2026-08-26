import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, BookOpen, GraduationCap, Clock } from 'lucide-react';

const SUGGESTIONS = [
    { icon: null, label: 'GraduationCap', text: 'Como calcular o IP acumulado?' },
    { icon: null, label: 'BookOpen', text: 'Quais sao as regras de segunda chamada?' },
    { icon: null, label: 'Clock', text: 'Prazos para trancamento de matricula' },
    { icon: null, label: 'Sparkles', text: 'Como funciona a progressao curricular?' },
];

export default function App() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => { scrollToBottom(); }, [messages, loading]);

    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    }, [input]);

    const sendMessage = async (text) => {
        const userMessage = text.trim();
        if (!userMessage || loading) return;
        setInput('');
        setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
        setLoading(true);
        try {
            const FLOW_ID = "UFG-RGCG";
            const response = await fetch('/api/v1/run/' + FLOW_ID + '?stream=false', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input_value: userMessage, output_type: 'chat', input_type: 'chat' }),
            });

            const data = await response.json();

            // Log completo para diagnóstico — veja no DevTools (F12 > Console)
            console.log('[Langflow] HTTP status:', response.status);
            console.log('[Langflow] Resposta completa:', JSON.stringify(data, null, 2));

            if (!response.ok) {
                const errMsg = data?.detail || data?.message || `Erro HTTP ${response.status}`;
                setMessages((prev) => [...prev, { role: 'assistant', content: `Erro do servidor: ${errMsg}` }]);
                return;
            }

            // Tenta múltiplos caminhos de acordo com diferentes versões do Langflow
            const out = data.outputs?.[0]?.outputs?.[0];
            const botResponse =
                out?.results?.message?.text ||
                out?.results?.message?.data?.text ||
                out?.outputs?.message?.message?.text ||
                out?.messages?.[0]?.message ||
                out?.messages?.[0]?.text ||
                out?.artifacts?.message ||
                data.result?.output ||
                null;

            if (botResponse) {
                setMessages((prev) => [...prev, { role: 'assistant', content: botResponse }]);
            } else {
                // Se não achou, exibe a resposta crua para ajudar no diagnóstico
                const raw = JSON.stringify(data, null, 2);
                console.warn('[Langflow] Caminho não encontrado. Resposta bruta:', raw);
                setMessages((prev) => [...prev, {
                    role: 'assistant',
                    content: '⚠️ Resposta recebida mas formato desconhecido.\nAbra o Console (F12) e veja "[Langflow] Resposta completa" para identificar o campo correto.'
                }]);
            }
        } catch (error) {
            console.error('[Langflow] Erro na requisição:', error);
            setMessages((prev) => [...prev, { role: 'assistant', content: 'Erro ao conectar com o assistente. Verifique se o Langflow está em execução.' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => { e.preventDefault(); sendMessage(input); };
    const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } };

    return (
        <div className="app-container">
            <header className="header">
                <div className="header-brand">
                    <div className="header-logo"><GraduationCap /></div>
                    <div>
                        <div className="header-title">Assistente RGCG - UFG</div>
                        <div className="header-subtitle">Regulamento Geral dos Cursos de Graduacao</div>
                    </div>
                </div>
                <div className="status-badge"><span className="status-dot" />Online</div>
            </header>

            <div className="messages-area">
                <div className="messages-inner">
                    {messages.length === 0 && !loading && (
                        <div className="welcome-screen">
                            <div className="welcome-icon"><Sparkles /></div>
                            <h1 className="welcome-title">Como posso te ajudar?</h1>
                            <p className="welcome-desc">Sou o assistente academico da UFG especializado no RGCG. Tire suas duvidas sobre calculo de IP, segunda chamada, prazos e muito mais.</p>
                            <div className="welcome-chips">
                                {SUGGESTIONS.map((s, i) => (
                                    <button key={i} className="welcome-chip" onClick={() => sendMessage(s.text)}>{s.text}</button>
                                ))}
                            </div>
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div key={index} className={'message-row' + (msg.role === 'user' ? ' user' : '')}>
                            <div className={'avatar ' + (msg.role === 'user' ? 'user' : 'ai')}>
                                {msg.role === 'user' ? <User size={15} color="#ccc" /> : <Bot size={15} color="#fff" />}
                            </div>
                            <div className="bubble-wrapper">
                                <span className="bubble-label">{msg.role === 'user' ? 'Voce' : 'Assistente RGCG'}</span>
                                <div className={'bubble ' + (msg.role === 'user' ? 'user' : 'ai')}>{msg.content}</div>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="typing-row">
                            <div className="avatar ai"><Bot size={15} color="#fff" /></div>
                            <div className="typing-bubble">
                                <span className="typing-dot" />
                                <span className="typing-dot" />
                                <span className="typing-dot" />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <div className="input-area">
                <form className="input-form" onSubmit={handleSubmit}>
                    <textarea ref={textareaRef} className="input-field" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Pergunte sobre o RGCG..." rows={1} disabled={loading} />
                    <button type="submit" className="send-btn" disabled={loading || !input.trim()} aria-label="Enviar mensagem"><Send size={15} /></button>
                </form>
                <p className="input-hint">Enter para enviar - Shift+Enter para nova linha</p>
            </div>
        </div>
    );
}
