import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Queue(){
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  async function load(){
    setLoading(true)
    try {
      const res = await axios.get(`${API}/api/posts`)
      setPosts(res.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ load() },[])

  async function remove(id){
    if(!confirm('Delete this post?')) return
    await axios.delete(`${API}/api/posts/${id}`)
    await load()
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold">Queue</h2>
        <button className="bg-gray-700 hover:bg-gray-600" onClick={load}>Refresh</button>
      </div>
      {loading ? (
        <div className="text-sm text-gray-400">Loading...</div>
      ) : (
        <div className="space-y-3">
          {posts.map(p => (
            <div key={p.id} className="border border-gray-800 rounded p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">#{p.id} · {p.status} · {p.target}</div>
                <div className="flex gap-2">
                  <button className="bg-red-700 hover:bg-red-600" onClick={()=>remove(p.id)}>Delete</button>
                </div>
              </div>
              <div className="mt-2 whitespace-pre-wrap">{p.caption}{p.include_disclosure?"\n\n#ad":""}</div>
              {p.media_url && <div className="text-sm"><a className="text-emerald-400 underline" href={p.media_url} target="_blank">media</a></div>}
              {p.shortened_url && <div className="text-sm"><a className="text-emerald-400 underline" href={p.shortened_url} target="_blank">link</a></div>}
              <div className="text-xs text-gray-500 mt-1">
                scheduled: {p.scheduled_at||'now'} · published: {p.published_at||'-'}
              </div>
            </div>
          ))}
          {posts.length===0 && <div className="text-sm text-gray-400">No posts yet.</div>}
        </div>
      )}
    </div>
  )
}