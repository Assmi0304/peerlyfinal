import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Code, 
  Paperclip, 
  Search, 
  MoreVertical, 
  ShieldCheck, 
  Sparkles,
  Pin
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { messageService } from '../services/messageService';
import { AppRoute, Conversation, ChatMessage } from '../types';

interface MessagesPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function MessagesPage({ onNavigate }: MessagesPageProps) {
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('conv-1');
  const [inputText, setInputText] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [codeLang, setCodeLang] = useState('typescript');
  const [codeContent, setCodeContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadConversations() {
      const data = await messageService.getConversations();
      setConversations(data);
      if (data.length > 0 && !activeConvId) {
        setActiveConvId(data[0].id);
      }
    }
    loadConversations();
  }, []);

  const activeConv = conversations.find((c) => c.id === activeConvId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !codeContent.trim()) return;

    const snippet = codeContent.trim() ? { language: codeLang, code: codeContent } : undefined;
    const textToSend = inputText.trim() || (snippet ? `Shared code snippet (${codeLang})` : '');

    const newMsg = await messageService.sendMessage(activeConvId, textToSend, snippet);

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === activeConvId) {
          return {
            ...c,
            lastMessage: textToSend,
            lastMessageTime: 'Just now',
            messages: [...c.messages, newMsg],
          };
        }
        return c;
      })
    );

    setInputText('');
    setCodeContent('');
    setShowCodeInput(false);
  };

  return (
    <div className="py-6 sm:py-8 bg-[#000000] text-white">
      <Container>
        <div className="h-[750px] rounded-xl border border-[#1A1F26] bg-[#0B0D10] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left Column: Conversations List (4 cols) */}
          <div className="md:col-span-4 border-r border-[#1A1F26] flex flex-col h-full bg-[#050608]">
            <div className="p-4 border-b border-[#1A1F26]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white tracking-tight">Direct Messages</h2>
                <Badge variant="tech" size="sm">{conversations.length} Active</Badge>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#8E97A4] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full bg-[#0B0D10] border border-[#1A1F26] rounded-md pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF]"
                />
              </div>
            </div>

            {/* Conversation Items */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#1A1F26]/50">
              {conversations.map((conv) => {
                const isSelected = conv.id === activeConvId;
                return (
                  <button
                    key={conv.id}
                    onClick={() => {
                      setActiveConvId(conv.id);
                      messageService.markAsRead(conv.id);
                    }}
                    className={`w-full p-4 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#11151A] border-l-2 border-[#2563FF]' : 'hover:bg-[#0B0D10]'
                    }`}
                  >
                    <Avatar
                      name={conv.participant?.name || 'Peer'}
                      seed={conv.participant?.avatarSeed}
                      size="md"
                      status={conv.participant?.status || 'online'}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs sm:text-sm text-white truncate">
                          {conv.participant?.name || 'Peer'}
                        </span>
                        <span className="text-[10px] font-mono text-[#8E97A4] shrink-0">
                          {conv.lastMessageTime}
                        </span>
                      </div>
                      <p className="text-xs text-[#A7ADB5] truncate mt-1">
                        {conv.lastMessage}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-[#2563FF] shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Chat Window (8 cols) */}
          <div className="md:col-span-8 flex flex-col h-full bg-[#0B0D10]">
            {activeConv ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-[#1A1F26] flex items-center justify-between bg-[#050608]">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={activeConv.participant?.name || 'Peer'}
                      seed={activeConv.participant?.avatarSeed}
                      size="md"
                      status={activeConv.participant?.status || 'online'}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-white">{activeConv.participant?.name || 'Peer'}</h3>
                        <Badge variant="tech" size="sm">Verified Peer</Badge>
                      </div>
                      <p className="text-xs font-mono text-[#8E97A4]">
                        {activeConv.participant?.branch} • {activeConv.participant?.year}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onNavigate('/profile')}
                    >
                      View Profile
                    </Button>
                  </div>
                </div>

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {activeConv.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 text-[11px] font-mono text-[#8E97A4]">
                        <span>{msg.senderName}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <div
                        className={`max-w-xl rounded-lg p-3.5 text-xs sm:text-sm leading-relaxed ${
                          msg.isSelf
                            ? 'bg-[#2563FF] text-white rounded-br-none'
                            : 'bg-[#11151A] text-[#E2E8F0] border border-[#1A1F26] rounded-bl-none'
                        }`}
                      >
                        {msg.text}

                        {/* Embedded Code Snippet */}
                        {msg.codeSnippet && (
                          <div className="mt-3 rounded-md bg-[#000000] p-3 border border-[#1A1F26] overflow-x-auto">
                            <div className="text-[10px] font-mono text-[#3B82FF] mb-1 uppercase">
                              {msg.codeSnippet.language} snippet
                            </div>
                            <pre className="text-xs font-mono text-[#E2E8F0]">
                              <code>{msg.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Optional Code Input Box */}
                {showCodeInput && (
                  <div className="p-3 bg-[#050608] border-t border-[#1A1F26] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-[#8E97A4]">
                      <span>Code Snippet Editor</span>
                      <select
                        value={codeLang}
                        onChange={(e) => setCodeLang(e.target.value)}
                        className="bg-[#0B0D10] text-xs font-mono text-white border border-[#1A1F26] rounded px-2 py-0.5"
                      >
                        <option value="typescript">TypeScript</option>
                        <option value="go">Go</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                        <option value="json">JSON</option>
                      </select>
                    </div>
                    <textarea
                      rows={4}
                      value={codeContent}
                      onChange={(e) => setCodeContent(e.target.value)}
                      placeholder="// Paste code snippet here..."
                      className="w-full bg-[#000000] border border-[#1A1F26] rounded p-2 text-xs font-mono text-[#E2E8F0] focus:outline-none focus:border-[#2563FF]"
                    />
                  </div>
                )}

                {/* Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-[#050608] border-t border-[#1A1F26] flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setShowCodeInput(!showCodeInput)}
                    className={`p-2 rounded-md transition-colors cursor-pointer ${
                      showCodeInput
                        ? 'bg-[#2563FF] text-white'
                        : 'text-[#8E97A4] hover:text-white hover:bg-[#11151A]'
                    }`}
                    title="Insert Code Snippet"
                  >
                    <Code className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Write a message to collaborate..."
                    className="flex-1 bg-[#0B0D10] border border-[#1A1F26] rounded-md px-3.5 py-2 text-xs sm:text-sm text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF]"
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    icon={<Send className="w-4 h-4" />}
                  >
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <EmptyState
                  title="No conversation selected"
                  description="Select a connection on the left to review chat threads."
                />
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
