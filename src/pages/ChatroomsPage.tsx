import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Trophy, 
  Cpu, 
  Palette, 
  Radio, 
  Rocket, 
  Send, 
  Pin, 
  Plus, 
  Check, 
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { useToast } from '../components/ui/Toast';
import { chatroomService } from '../services/chatroomService';
import { AppRoute, Chatroom } from '../types';

interface ChatroomsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ChatroomsPage({ onNavigate }: ChatroomsPageProps) {
  const { toast } = useToast();
  const [chatrooms, setChatrooms] = useState<Chatroom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('room-1');
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadChatrooms() {
      const data = await chatroomService.getAllChatrooms();
      setChatrooms(data);
      if (data.length > 0 && !selectedRoomId) {
        setSelectedRoomId(data[0].id);
      }
    }
    loadChatrooms();
  }, []);

  const activeRoom = chatrooms.find((r) => r.id === selectedRoomId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages]);

  const handleToggleJoin = async (id: string) => {
    const isJoined = await chatroomService.toggleJoinChatroom(id);
    setChatrooms((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              isJoined,
              memberCount: r.memberCount + (isJoined ? 1 : -1),
            }
          : r
      )
    );
    toast.success(isJoined ? 'Joined Hub' : 'Left Hub');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeRoom) return;

    const newMsg = await chatroomService.sendMessage(activeRoom.id, inputMessage.trim());

    setChatrooms((prev) =>
      prev.map((r) =>
        r.id === activeRoom.id
          ? { ...r, messages: [...r.messages, newMsg] }
          : r
      )
    );

    setInputMessage('');
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Trophy':
        return <Trophy className="w-5 h-5 text-amber-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-[#3B82FF]" />;
      case 'Palette':
        return <Palette className="w-5 h-5 text-[#3B82FF]" />;
      case 'Radio':
        return <Radio className="w-5 h-5 text-emerald-400" />;
      case 'Rocket':
        return <Rocket className="w-5 h-5 text-[#3B82FF]" />;
      default:
        return <Users className="w-5 h-5 text-[#3B82FF]" />;
    }
  };

  return (
    <div className="py-6 sm:py-8 bg-[#000000] text-white">
      <Container>
        {/* Header */}
        <div className="pb-6 border-b border-[#1A1F26] mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#3B82FF] text-xs font-mono border border-[#2563FF]/20">
              CAMPUS GUILDS & WAR ROOMS
            </span>
            <span className="text-xs font-mono text-[#8E97A4]">{chatrooms.length} ACTIVE HUBS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Campus Collaboration Hubs
          </h1>
          <p className="text-sm sm:text-base text-[#A7ADB5] mt-1 max-w-2xl">
            Join disciplinary group channels, share hackathon ideation threads, ask hardware questions, and review design prototypes.
          </p>
        </div>

        {/* 2-Column Chatroom Layout */}
        <div className="h-[750px] rounded-xl border border-[#1A1F26] bg-[#0B0D10] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left Column: Hub Selector (4 cols) */}
          <div className="md:col-span-4 border-r border-[#1A1F26] flex flex-col h-full bg-[#050608]">
            <div className="p-4 border-b border-[#1A1F26]">
              <h2 className="text-sm font-bold text-white tracking-tight uppercase font-mono text-[#8E97A4]">
                All Channels
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#1A1F26]/50">
              {chatrooms.map((room) => {
                const isSelected = room.id === selectedRoomId;
                return (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`w-full p-4 flex items-start gap-3.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#11151A] border-l-2 border-[#2563FF]' : 'hover:bg-[#0B0D10]'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-[#0B0D10] border border-[#1A1F26] shrink-0">
                      {getIcon(room.iconName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs sm:text-sm text-white truncate">
                          {room?.name || 'Channel'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A7ADB5] line-clamp-1 mt-0.5">
                        {room?.tagline}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-[#8E97A4]">
                        <span>{room?.memberCount || 0} members</span>
                        <span>•</span>
                        <span className="text-emerald-400">{room?.activeCount || 0} online</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Channel Feed (8 cols) */}
          <div className="md:col-span-8 flex flex-col h-full bg-[#0B0D10]">
            {activeRoom ? (
              <>
                {/* Room Header */}
                <div className="p-4 border-b border-[#1A1F26] flex items-center justify-between bg-[#050608]">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#0B0D10] border border-[#1A1F26]">
                      {getIcon(activeRoom?.iconName || 'Code2')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm sm:text-base text-white">{activeRoom?.name || 'Channel'}</h3>
                        <Badge variant="tech" size="sm">{activeRoom?.category}</Badge>
                      </div>
                      <p className="text-xs text-[#A7ADB5]">{activeRoom?.tagline}</p>
                    </div>
                  </div>

                  <Button
                    variant={activeRoom.isJoined ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => handleToggleJoin(activeRoom.id)}
                  >
                    {activeRoom.isJoined ? 'Joined' : 'Join Hub'}
                  </Button>
                </div>

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {/* Pinned notice */}
                  {activeRoom.messages.filter((m) => m.pinned).map((pMsg) => (
                    <div key={pMsg.id} className="p-3.5 rounded-lg bg-[#2563FF]/10 border border-[#2563FF]/30 flex items-start gap-2.5">
                      <Pin className="w-4 h-4 text-[#3B82FF] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-mono text-[#3B82FF] font-semibold">
                          PINNED ANNOUNCEMENT • {pMsg.senderName} ({pMsg.senderRole})
                        </div>
                        <p className="text-xs text-[#E2E8F0] mt-1">{pMsg.text}</p>
                      </div>
                    </div>
                  ))}

                  {/* Regular messages */}
                  {activeRoom.messages.filter((m) => !m.pinned).map((msg) => (
                    <div key={msg.id} className="flex items-start gap-3">
                      <Avatar
                        name={msg.senderName}
                        seed={msg.senderAvatarSeed}
                        size="sm"
                        status="online"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-white">{msg.senderName}</span>
                          <span className="text-[10px] font-mono text-[#3B82FF]">{msg.senderRole}</span>
                          <span className="text-[10px] font-mono text-[#8E97A4]">{msg.timestamp}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#E2E8F0] mt-1 leading-relaxed">
                          {msg.text}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-[#050608] border-t border-[#1A1F26] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={`Message #${activeRoom.name}...`}
                    className="flex-1 bg-[#0B0D10] border border-[#1A1F26] rounded-md px-3.5 py-2 text-xs sm:text-sm text-white placeholder-[#8E97A4] focus:outline-none focus:border-[#2563FF]"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    icon={<Send className="w-4 h-4" />}
                  >
                    Post
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-[#8E97A4]">
                Select a channel to join discussion.
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
