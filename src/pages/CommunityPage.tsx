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
    <main id="main" className="mx-auto max-w-6xl px-6 pb-20 pt-4 sm:px-10">
      <p className="font-hand text-2xl text-sunrise-deep">open to everyone</p>
      <h1 className="font-display text-5xl sm:text-6xl">The <span className="mark">community</span> board</h1>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <form onSubmit={publish} className="card border-2 border-dashed border-ink/30 p-5">
            <label htmlFor="post" className="sr-only">Write a post</label>
            <textarea
              id="post"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={400}
              placeholder="What's on your mind? Ask for help, share a win, find a teammate…"
              className="w-full resize-none bg-transparent text-lg outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {POST_TAGS.map((t) => (
                <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)} className={`chip cursor-pointer ${tag === t ? 'bg-ink text-cream' : ''}`}>{t}</button>
              ))}
              <span className="flex-1" />
              <button type="submit" className="btn btn-orange" disabled={!text.trim()}>Post</button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts">
            {(['All', ...POST_TAGS] as const).map((t) => (
              <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)} className={`chip cursor-pointer ${filter === t ? 'bg-ink text-cream' : ''}`}>{t}</button>
            ))}
          </div>

          {shown.length === 0 && <p className="card p-6 text-muted">No posts here yet. Be the first.</p>}
          {shown.map((p) => (
            <article key={p.id} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full font-extrabold" style={{ background: p.color }}>{p.author[0]}</span>
                <div className="flex-1">
                  <p className="font-semibold">{p.author}</p>
                  <p className="text-sm text-muted">{p.when}</p>
                </div>
                <span className="chip">{p.tag}</span>
              </div>
              <p className="mt-4 text-[17px] leading-relaxed">{p.text}</p>
              <div className="mt-4 flex gap-5 text-sm text-muted">
                <button type="button" onClick={() => like(p.id)} className="cursor-pointer hover:text-sunrise-deep" aria-label={`Like post by ${p.author}`}>♥ {p.likes}</button>
                <span>{p.comments} comments</span>
              </div>
            </article>
          ))}
          <p className="text-sm text-muted">Demo: posts are saved on this device only.</p>
        </div>

        <aside className="space-y-4">
          <div className="rotate-2 bg-golden p-5 shadow-lg"><p className="font-hand text-2xl leading-tight">Be kind. Help first, flex second.</p></div>
          <div className="rounded-3xl bg-ink p-6 text-cream">
            <h2 className="font-display text-xl">Need a team?</h2>
            <p className="mt-2 text-sm leading-relaxed text-cream/80">Describe your idea and Peerly picks the people.</p>
            <Link to="/team-builder" className="btn mt-4 bg-mint text-ink">Build a team</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
