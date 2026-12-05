import { ImageResponse } from 'next/og'
import { getArticle } from '@/lib/blog'
import { notFound } from 'next/navigation'
const size = { width: 1200, height: 630 }

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getArticle((await params).slug)
  if (!post) notFound()
  if (post.slug === 'navicat-postgresql-performance-one-million-orders') {
    return new ImageResponse(
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', height: '100%', padding: 64, background: '#08251a', color: '#f5f1e7', border: '10px solid #d6b568' }}>
        <div style={{ color: '#d6b568', fontSize: 24 }}>MUNI PRASAD K · ARCHITECTURE IN MOTION</div>
        <div style={{ fontSize: 64, lineHeight: 1.05, marginTop: 24 }}>One Million Orders.</div>
        <div style={{ fontSize: 54, lineHeight: 1.12, marginTop: 8 }}>Three PostgreSQL Performance Problems.</div>
        <div style={{ display: 'flex', gap: 20, marginTop: 32, fontSize: 27, color: '#c5d7c9' }}>
          <span>Date filtering</span><span>·</span><span>Covering index</span><span>·</span><span>Keyset pagination</span>
        </div>
        <div style={{ fontSize: 25, color: '#d6b568', marginTop: 36 }}>PostgreSQL 18.7 · Navicat Premium 18 Enterprise</div>
      </div>, size,
    )
  }
  return new ImageResponse(<div style={{ background: '#08251a', color: '#f5f1e7', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 76, width: '100%', height: '100%', border: '10px solid #d6b568' }}><div style={{ color: '#d6b568', fontSize: 24, marginBottom: 36 }}>MUNI PRASAD K · ENGINEERING JOURNAL</div><div style={{ fontSize: 66, lineHeight: 1.1 }}>{post.title}</div><div style={{ color: '#c5d7c9', fontSize: 26, marginTop: 36 }}>{post.tags.join(' · ')}</div></div>, size)
}
