import { Notification } from '../../types';

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    type: 'match_alert',
    title: 'High AI Synergy Match Detected',
    body: 'Aarav Sharma (CSE 3rd Year) shares a 94% compatibility score with your collaboration profile for Smart India Hackathon 2026.',
    timestamp: '15 minutes ago',
    read: false,
    actionUrl: '/matches',
    actor: {
      name: 'Aarav Sharma',
      avatarSeed: 'aarav',
    },
  },
  {
    id: 'notif-2',
    type: 'connection_request',
    title: 'Inbound Connection Request',
    body: 'Sneha Kulkarni (MBA Tech) sent you a connection request with a note regarding CampusVault.',
    timestamp: '2 hours ago',
    read: false,
    actionUrl: '/connections',
    actor: {
      name: 'Sneha Kulkarni',
      avatarSeed: 'sneha',
    },
  },
  {
    id: 'notif-3',
    type: 'team_invite',
    title: 'Invitation to Join Team NexusAI',
    body: 'Aarav Sharma invited you to join NexusAI as a Lead Designer / Frontend Developer for SIH 2026.',
    timestamp: '5 hours ago',
    read: false,
    actionUrl: '/teams',
    actor: {
      name: 'NexusAI',
      avatarSeed: 'aarav',
    },
  },
  {
    id: 'notif-4',
    type: 'post_interest',
    title: '3 New Applicants on your Collaboration Post',
    body: 'Students with React & Tailwind experience applied to your open UI/UX Designer role.',
    timestamp: '1 day ago',
    read: true,
    actionUrl: '/posts',
  },
  {
    id: 'notif-5',
    type: 'message',
    title: 'New Direct Message',
    body: 'Ananya Verma: "The quantized ONNX model achieves 45ms inference on standard CPU!"',
    timestamp: '1 day ago',
    read: true,
    actionUrl: '/messages',
    actor: {
      name: 'Ananya Verma',
      avatarSeed: 'ananya',
    },
  },
  {
    id: 'notif-6',
    type: 'system',
    title: 'Campus Network Verified',
    body: 'Your institutional college credentials for PSIT Kanpur were verified. All college-exclusive hubs are unlocked.',
    timestamp: '3 days ago',
    read: true,
    actionUrl: '/profile',
  },
];
