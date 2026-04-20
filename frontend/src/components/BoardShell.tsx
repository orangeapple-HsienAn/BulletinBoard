import { useState, useEffect, useRef } from 'react'
import type { ThemeKey, Post } from '../types'
import { themeMap } from '../data/themes'
import { initialPosts } from '../data/initialPosts'
import Composer from './Composer'
import PostCard from './PostCard'
import { getLatestPost, getHistory, getPostCount, searchPosts } from '../api'

export default function BoardShell() {
  const [theme, setTheme] = useState<ThemeKey>('office')
  const [latestPost, setLatestPost] = useState<Post | null>(initialPosts[0] ?? null)
  const [historyPosts, setHistoryPosts] = useState<Post[]>(initialPosts.slice(1))
  const [postCount, setPostCount] = useState<number | null>(null)
  const [loadingLatest, setLoadingLatest] = useState(true)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Post[] | null>(null)
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const originalLatest = useRef<Post | null>(null)
  const originalHistory = useRef<Post[]>([])

  useEffect(() => {
    getLatestPost()
      .then(post => {
        setLatestPost(post)
        originalLatest.current = post
      })
      .catch(err => console.error('載入最新公告失敗：', err))
      .finally(() => setLoadingLatest(false))

    getHistory()
      .then(posts => {
        setHistoryPosts(posts)
        originalHistory.current = posts
      })
      .catch(err => console.error('載入歷史訊息失敗：', err))
      .finally(() => setLoadingHistory(false))

    getPostCount()
      .then(count => setPostCount(count))
      .catch(err => console.error('載入公告總數失敗：', err))
  }, [])

  function handleSearch(q: string) {
    setSearchQuery(q)
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!q.trim()) {
      setSearchResults(null)
      setLatestPost(originalLatest.current)
      setHistoryPosts(originalHistory.current)
      return
    }

    debounceRef.current = setTimeout(() => {
      setSearching(true)
      searchPosts(q)
        .then(results => setSearchResults(results))
        .catch(err => console.error('搜尋失敗：', err))
        .finally(() => setSearching(false))
    }, 300)
  }

  const isSearching = searchQuery.trim().length > 0
  const displayLatest = isSearching
    ? (searchResults?.find(p => p.id === originalLatest.current?.id) ?? null)
    : latestPost
  const displayHistory = isSearching
    ? (searchResults?.filter(p => p.id !== originalLatest.current?.id) ?? [])
    : historyPosts

  const { className, title } = themeMap[theme]

  function handlePublish(post: Post) {
    setHistoryPosts(prev => latestPost ? [latestPost, ...prev] : prev)
    setLatestPost(post)
  }

  return (
    <section className={`board-shell ${className}`}>
      <div className="board-topbar">
        <div className="board-heading">
          <h2>{title}</h2>
          <div className="board-subtitle">最新公告會固定顯示在最上方，方便快速查看</div>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="搜尋公告..."
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
          />
        </div>

        <div className="theme-switcher">
          <label htmlFor="themeSelect">風格</label>
          <select
            id="themeSelect"
            value={theme}
            onChange={e => setTheme(e.target.value as ThemeKey)}
          >
            <option value="office">辦公室</option>
            <option value="classroom">教室</option>
            <option value="fridge">冰箱</option>
          </select>
        </div>
      </div>

      <Composer onPublish={handlePublish} />

      <div className="sections">
        <div className="section-title">最新公告</div>
        <div className="latest-area">
          {loadingLatest ? (
            <div className="empty">載入中...</div>
          ) : displayLatest ? (
            <PostCard post={displayLatest} isLatest />
          ) : (
            <div className="empty">{isSearching ? '找不到相關公告。' : '目前沒有公告。'}</div>
          )}
        </div>

        <div className="section-title">
          歷史訊息{!isSearching && postCount !== null ? `（共 ${postCount} 則）` : ''}
        </div>
        <div className="history-area">
          {loadingHistory || searching ? (
            <div className="empty">載入中...</div>
          ) : displayHistory.length > 0 ? (
            displayHistory.map((post, i) => <PostCard key={i} post={post} />)
          ) : (
            <div className="empty">{isSearching ? '找不到相關公告。' : '目前沒有歷史訊息。'}</div>
          )}
        </div>
      </div>
    </section>
  )
}
