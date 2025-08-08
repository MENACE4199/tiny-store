import React, { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Composer(){
  const [caption, setCaption] = useState('')
  const [mediaUrl, setMediaUrl] = useState('')
  const [affiliateUrl, setAffiliateUrl] = useState('')
  const [includeDisclosure, setIncludeDisclosure] = useState(true)
  const [utm, setUtm] = useState({ source:'social', medium:'social', campaign:'default', term:'', content:'' })
  const [scheduledAt, setScheduledAt] = useState('')
  const [target, setTarget] = useState('webhook')
  const [useBitly, setUseBitly] = useState(false)
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(null)

  async function submit(){
    setSaving(true)
    try {
      const body = {
        caption,
        media_url: mediaUrl,
        affiliate_url: affiliateUrl,
        include_disclosure: includeDisclosure,
        utm,
        scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        target,
        use_bitly: useBitly,
      }
      const res = await axios.post(`${API}/api/posts`, body)
      setCreated(res.data)
      setCaption(''); setMediaUrl(''); setAffiliateUrl(''); setUseBitly(false); setScheduledAt('');
    } catch(e){
      console.error(e)
      alert('Failed to create post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card space-y-3">
        <h2 className="text-lg font-semibold">Compose</h2>
        <div>
          <label className="text-sm text-gray-400">Caption</label>
          <textarea rows={6} value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Write your post..." />
        </div>
        <div>
          <label className="text-sm text-gray-400">Media URL (image/video)</label>
          <input value={mediaUrl} onChange={e=>setMediaUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <label className="text-sm text-gray-400">Affiliate URL</label>
          <input value={affiliateUrl} onChange={e=>setAffiliateUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div className="flex items-center gap-2">
          <input id="disc" type="checkbox" checked={includeDisclosure} onChange={e=>setIncludeDisclosure(e.target.checked)} />
          <label htmlFor="disc" className="text-sm text-gray-300">Include disclosure (#ad)</label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-sm text-gray-400">UTM Source</label>
            <input value={utm.source} onChange={e=>setUtm({...utm, source:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-400">UTM Medium</label>
            <input value={utm.medium} onChange={e=>setUtm({...utm, medium:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-400">UTM Campaign</label>
            <input value={utm.campaign} onChange={e=>setUtm({...utm, campaign:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-400">UTM Term</label>
            <input value={utm.term} onChange={e=>setUtm({...utm, term:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-400">UTM Content</label>
            <input value={utm.content} onChange={e=>setUtm({...utm, content:e.target.value})} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-sm text-gray-400">Scheduled At</label>
            <input type="datetime-local" value={scheduledAt} onChange={e=>setScheduledAt(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-gray-400">Target</label>
            <select value={target} onChange={e=>setTarget(e.target.value)}>
              <option value="webhook">Webhook</option>
              <option value="buffer">Buffer</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input id="bitly" type="checkbox" checked={useBitly} onChange={e=>setUseBitly(e.target.checked)} />
          <label htmlFor="bitly" className="text-sm text-gray-300">Shorten links with Bitly (if configured)</label>
        </div>
        <div>
          <button disabled={saving} onClick={submit}>Save to Queue</button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-2">Preview</h2>
        <div className="text-gray-300 whitespace-pre-wrap">{caption}{includeDisclosure?"\n\n#ad":""}</div>
        {mediaUrl && (
          <div className="mt-2"><a className="text-emerald-400 underline" href={mediaUrl} target="_blank">Media</a></div>
        )}
        {created && (
          <div className="mt-4 text-sm text-gray-400">Saved post #{created.id}</div>
        )}
      </div>
    </div>
  )
}