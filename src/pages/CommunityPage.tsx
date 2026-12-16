import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { POST_TAGS, SEED_POSTS, type Post, type PostTag } from '../data/community';

const STORE_KEY = 'peerly_community_posts';

function load(): Post[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as Post[];
  } catch {
    // fall through to the demo posts
  }
  return SEED_POSTS;
}

export function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>(load);
  const [text, setText] = useState('');
  const [tag, setTag] = useState<PostTag>('Help');
  const [filter, setFilter] = useState<PostTag | 'All'>('All');

  function save(next: Post[]) {
    setPosts(next);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      // storage can be unavailable; the posts still show for this visit
    }
  }

  function publish(e: FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    save([{ id: `u${Date.now()}`, author: 'You', tag, text: body, likes: 0, comments: 0, color: '#FFC857', when: 'Just now' }, ...posts]);
    setText('');
  }

  function like(id: string) {
    save(posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)));
  }

  const shown = filter === 'All' ? posts : posts.filter((p) => p.tag === filter);

  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-10">
      <p className="eyebrow">Open to everyone</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">The <span className="font-brand font-normal text-[#60A5FA]">community</span> board</h1>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <form onSubmit={publish} className="card border-dashed border-[#262D38] p-5">
            <label htmlFor="post" className="sr-only">Write a post</label>
            <textarea
              id="post"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={400}
              placeholder="What's on your mind? Ask for help, share a win, find a teammate…"
              className="w-full resize-none bg-transparent text-lg text-white outline-none placeholder:text-[#8E97A4]"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {POST_TAGS.map((t) => (
                <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)} className="chip cursor-pointer">{t}</button>
              ))}
              <span className="flex-1" />
              <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Post</button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts">
            {(['All', ...POST_TAGS] as const).map((t) => (
              <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)} className="chip cursor-pointer">{t}</button>
            ))}
          </div>

          {shown.length === 0 && <p className="card p-6 text-[#8E97A4]">No posts here yet. Be the first.</p>}
          {shown.map((p) => (
            <article key={p.id} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ background: p.color }}>{p.author[0]}</span>
                <div className="flex-1">
                  <p className="font-semibold">{p.author}</p>
                  <p className="text-sm text-[#8E97A4]">{p.when}</p>
                </div>
                <span className="chip">{p.tag}</span>
              </div>
              <p className="mt-4 text-[17px] leading-relaxed">{p.text}</p>
              <div className="mt-4 flex gap-5 text-sm text-[#8E97A4]">
                <button type="button" onClick={() => like(p.id)} className="cursor-pointer hover:text-[#60A5FA]" aria-label={`Like post by ${p.author}`}>♥ {p.likes}</button>
                <span>{p.comments} comments</span>
              </div>
            </article>
          ))}
          <p className="text-sm text-[#8E97A4]">Demo: posts are saved on this device only.</p>
        </div>

        <aside className="space-y-4">
          <div className="card p-5"><p className="font-brand text-xl leading-snug text-[#60A5FA]">Be kind. Help first, flex second.</p></div>
          <div className="card p-6">
            <h2 className="text-xl font-semibold">Need a team?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B4BCC8]">Describe your idea and Peerly picks the people.</p>
            <Link to="/team-builder" className="btn btn-primary mt-4">Build a team</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
