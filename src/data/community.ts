export type PostTag = 'Help' | 'Showcase' | 'Looking for team';
export const POST_TAGS: PostTag[] = ['Help', 'Showcase', 'Looking for team'];

export interface Post {
  id: string;
  author: string;
  tag: PostTag;
  text: string;
  likes: number;
  comments: number;
  color: string;
  when: string;
}

export const SEED_POSTS: Post[] = [
  { id: 'p1', author: 'Kabir Shah', tag: 'Looking for team', text: 'Need a backend person for a hackathon next week. React frontend is ready, we need FastAPI help.', likes: 12, comments: 4, color: '#2563FF', when: '2 hours ago' },
  { id: 'p2', author: 'Meera Rao', tag: 'Showcase', text: 'Finished my first CP-SAT scheduler today. Happy to explain how constraints work if anyone wants a walkthrough.', likes: 21, comments: 6, color: '#7C3AED', when: '5 hours ago' },
  { id: 'p3', author: 'Zoya Khan', tag: 'Help', text: 'Which is better for a college portfolio: three small projects or one big one?', likes: 9, comments: 11, color: '#059669', when: 'Yesterday' },
];
