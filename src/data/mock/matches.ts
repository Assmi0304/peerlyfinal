import { Match } from '../../types';
import { MOCK_STUDENTS } from './students';

export const MOCK_MATCHES: Match[] = [
  {
    id: 'match-1',
    studentId: 'student-current',
    targetStudentId: 'student-1',
    targetStudent: MOCK_STUDENTS[0],
    overallScore: 94,
    skillCompatibility: 96,
    roleCompatibility: 92,
    availabilityCompatibility: 95,
    explanation: 'Exceptional complementary backend stack (Go, PostgreSQL, Node) and shared ambition for Smart India Hackathon. Aligned availability during weekday evenings and full weekends.',
    analysis: {
      strengths: [
        'Complementary technical stack: Advanced Go & Node.js backend pairs with UI/Frontend development',
        'Directly aligned participation timeline for upcoming national hackathons',
        'Proven track record with 5 hackathons and 8 production projects',
      ],
      potentialGaps: [
        'Both students have strong project leadership orientation; role division should be clarified early',
      ],
      recommendationNote: 'Ideal candidate for lead backend engineer in competitive 48-hour build teams.',
    },
  },
  {
    id: 'match-2',
    studentId: 'student-current',
    targetStudentId: 'student-2',
    targetStudent: MOCK_STUDENTS[1],
    overallScore: 91,
    skillCompatibility: 94,
    roleCompatibility: 88,
    availabilityCompatibility: 90,
    explanation: 'High AI/ML synergy. Ananya brings deep PyTorch and computer vision research expertise, creating a complete full-stack machine learning pipeline when paired with frontend systems.',
    analysis: {
      strengths: [
        'Specialized knowledge in PyTorch, computer vision, and LLM orchestration with LangChain',
        'Active research orientation suitable for novel AI/ML challenge tracks',
        'Complementary to web platform and API development',
      ],
      potentialGaps: [
        'Ananya is balancing coursework with lab research, preferring async collaboration on weekdays',
      ],
      recommendationNote: 'Strong recommendation for AI-centric research challenges and generative intelligence projects.',
    },
  },
  {
    id: 'match-3',
    studentId: 'student-current',
    targetStudentId: 'student-3',
    targetStudent: MOCK_STUDENTS[2],
    overallScore: 89,
    skillCompatibility: 92,
    roleCompatibility: 95,
    availabilityCompatibility: 82,
    explanation: 'Perfect design engineering alignment. Rohan specializes in Figma design systems, Tailwind CSS, and Framer Motion micro-interactions, turning complex backend logic into editorial interfaces.',
    analysis: {
      strengths: [
        'Pristine visual craftsmanship and rapid Figma to React component translation',
        'Actively looking for high-impact teams with verified engineering backends',
        'Enthusiastic about zero-slop dark interfaces and accessible interactions',
      ],
      potentialGaps: [
        '2nd-year student with fewer multi-month production deployments, but high velocity in sprint hackathons',
      ],
      recommendationNote: 'Essential design partner for teams wanting to stand out in demo judging and UI grading.',
    },
  },
  {
    id: 'match-4',
    studentId: 'student-current',
    targetStudentId: 'student-6',
    targetStudent: MOCK_STUDENTS[5],
    overallScore: 88,
    skillCompatibility: 85,
    roleCompatibility: 94,
    availabilityCompatibility: 86,
    explanation: 'Strategic business & product synergy. Sneha brings tech management, pitch mastery, and user validation expertise to elevate technical prototypes into fundable startup concepts.',
    analysis: {
      strengths: [
        'Exemplary pitch deck storytelling and business model formulation',
        'Handles customer discovery surveys, market sizing, and judge Q&A preparation',
        'Deep understanding of tech product management lifecycle',
      ],
      potentialGaps: [
        'Non-technical coding contribution; operates on product management and business strategy',
      ],
      recommendationNote: 'Crucial addition for incubator tracks, demo days, and venture pitch competitions.',
    },
  },
  {
    id: 'match-5',
    studentId: 'student-current',
    targetStudentId: 'student-4',
    targetStudent: MOCK_STUDENTS[3],
    overallScore: 86,
    skillCompatibility: 88,
    roleCompatibility: 84,
    availabilityCompatibility: 85,
    explanation: 'Unique hardware-to-cloud bridge. Pooja brings ESP32, LoRaWAN, and MQTT expertise to expand software architectures into physical IoT devices and smart campus grids.',
    analysis: {
      strengths: [
        'Physical computing and embedded firmware mastery (C++, ESP32, AWS IoT)',
        '4th-year veteran with 6 hackathons and deployed hardware prototypes',
      ],
      potentialGaps: [
        'Requires physical lab setup for circuit assembly before end-to-end testing',
      ],
      recommendationNote: 'Ideal partner for Smart City, AgriTech, and hardware-software hybrid tracks.',
    },
  },
];
