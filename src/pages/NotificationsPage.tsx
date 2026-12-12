import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Sparkles, 
  UserPlus, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  CheckCheck, 
  ArrowRight,
  Clock
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { notificationService } from '../services/notificationService';
import { AppRoute, Notification } from '../types';

interface NotificationsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function NotificationsPage({ onNavigate }: NotificationsPageProps) {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    async function loadNotifications() {
      const data = await notificationService.getAllNotifications();
      setNotifications(data);
    }
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All Notifications Marked as Read');
  };

  const handleNotificationClick = async (notif: Notification) => {
    await notificationService.markAsRead(notif.id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.actionUrl) {
      onNavigate(notif.actionUrl as AppRoute);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'match_alert':
        return <Sparkles className="w-5 h-5 text-[#3B82FF]" />;
      case 'connection_request':
        return <UserPlus className="w-5 h-5 text-emerald-400" />;
      case 'team_invite':
        return <Users className="w-5 h-5 text-[#3B82FF]" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-blue-400" />;
      case 'system':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      default:
        return <Bell className="w-5 h-5 text-[#8E97A4]" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#1A1F26]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#3B82FF] text-xs font-mono border border-[#2563FF]/20">
                NOTIFICATION FEED
              </span>
              {unreadCount > 0 && (
                <span className="text-xs font-mono text-[#3B82FF]">{unreadCount} UNREAD ALERTS</span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Campus Notifications
            </h1>
            <p className="text-sm sm:text-base text-[#A7ADB5] mt-1">
              Real-time match alerts, connection invites, team updates, and system verifications.
            </p>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={<CheckCheck className="w-4 h-4" />}
              onClick={handleMarkAllRead}
            >
              Mark All as Read
            </Button>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-3 pt-8 max-w-3xl">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-5 rounded-xl border transition-all cursor-pointer flex items-start gap-4 ${
                  notif.read
                    ? 'bg-[#0B0D10] border-[#1A1F26] hover:bg-[#11151A]'
                    : 'bg-[#11151A] border-[#2563FF]/30 hover:border-[#2563FF]/60 shadow-sm'
                }`}
              >
                <div className="p-2.5 rounded-lg bg-[#000000] border border-[#1A1F26] shrink-0 mt-0.5">
                  {getIcon(notif.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-sm sm:text-base font-semibold ${notif.read ? 'text-white' : 'text-[#3B82FF]'}`}>
                      {notif.title}
                    </h3>
                    <span className="text-xs font-mono text-[#8E97A4] shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {notif.timestamp}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 leading-relaxed">
                    {notif.body}
                  </p>

                  {notif.actionUrl && (
                    <div className="flex items-center gap-1 text-xs font-mono text-[#3B82FF] mt-2.5 hover:underline">
                      Inspect Action <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </div>

                {!notif.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2563FF] shrink-0 mt-2" />
                )}
              </div>
            ))
          ) : (
            <EmptyState
              title="No notifications yet"
              description="You'll receive match notifications and team invitations here."
            />
          )}
        </div>
      </Container>
    </div>
  );
}
