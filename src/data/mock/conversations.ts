import { Conversation } from '../../types';
import { MOCK_STUDENTS } from './students';

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    participant: MOCK_STUDENTS[0], // Aarav Sharma
    lastMessage: 'Awesome, I pushed the updated Docker compose configuration for the PostgreSQL and Go API service.',
    lastMessageTime: '10:42 AM',
    unreadCount: 2,
    isPinned: true,
    messages: [
      {
        id: 'm-1',
        senderId: 'student-1',
        senderName: 'Aarav Sharma',
        senderAvatarSeed: 'aarav',
        text: 'Hey! Are you still looking for backend collaborators for SIH 2026? I saw your requirement on Peerly.',
        timestamp: 'Yesterday 4:15 PM',
        isSelf: false,
      },
      {
        id: 'm-2',
        senderId: 'student-current',
        senderName: 'Assmi Singh',
        senderAvatarSeed: 'assmi',
        text: 'Hey Aarav! Absolutely. We are building the offline telemedicine diagnostics platform and need strong Go & microservices architecture.',
        timestamp: 'Yesterday 4:22 PM',
        isSelf: true,
      },
      {
        id: 'm-3',
        senderId: 'student-1',
        senderName: 'Aarav Sharma',
        senderAvatarSeed: 'aarav',
        text: 'That aligns perfectly with my background in distributed systems. Here is how I normally configure the service gateway:',
        timestamp: 'Yesterday 4:28 PM',
        isSelf: false,
        codeSnippet: {
          language: 'go',
          code: `package main\n\nimport "github.com/gin-gonic/gin"\n\nfunc SetupRouter() *gin.Engine {\n    r := gin.Default()\n    r.GET("/api/v1/health", HealthCheck)\n    r.POST("/api/v1/triage/infer", HandleTriage)\n    return r\n}`,
        },
      },
      {
        id: 'm-4',
        senderId: 'student-current',
        senderName: 'Assmi Singh',
        senderAvatarSeed: 'assmi',
        text: 'Clean setup! Let us integrate this with our React client today.',
        timestamp: '10:30 AM',
        isSelf: true,
      },
      {
        id: 'm-5',
        senderId: 'student-1',
        senderName: 'Aarav Sharma',
        senderAvatarSeed: 'aarav',
        text: 'Awesome, I pushed the updated Docker compose configuration for the PostgreSQL and Go API service.',
        timestamp: '10:42 AM',
        isSelf: false,
      },
    ],
  },
  {
    id: 'conv-2',
    participant: MOCK_STUDENTS[1], // Ananya Verma
    lastMessage: 'The quantized ONNX model achieves 45ms inference on standard CPU!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    isPinned: false,
    messages: [
      {
        id: 'm-6',
        senderId: 'student-2',
        senderName: 'Ananya Verma',
        senderAvatarSeed: 'ananya',
        text: 'Hey! I tested the multimodal embedding model on the medical dataset sample you shared.',
        timestamp: 'Aug 14, 2:10 PM',
        isSelf: false,
      },
      {
        id: 'm-7',
        senderId: 'student-2',
        senderName: 'Ananya Verma',
        senderAvatarSeed: 'ananya',
        text: 'The quantized ONNX model achieves 45ms inference on standard CPU!',
        timestamp: 'Aug 14, 2:15 PM',
        isSelf: false,
      },
    ],
  },
  {
    id: 'conv-3',
    participant: MOCK_STUDENTS[2], // Rohan Gupta
    lastMessage: 'Check out the new design tokens I set up in Figma for the dark mode cards.',
    lastMessageTime: 'Aug 12',
    unreadCount: 0,
    isPinned: false,
    messages: [
      {
        id: 'm-8',
        senderId: 'student-3',
        senderName: 'Rohan Gupta',
        senderAvatarSeed: 'rohan',
        text: 'Check out the new design tokens I set up in Figma for the dark mode cards.',
        timestamp: 'Aug 12, 6:40 PM',
        isSelf: false,
      },
    ],
  },
];
