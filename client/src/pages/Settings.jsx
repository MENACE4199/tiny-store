import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Settings(){
  const [keys, setKeys] = useState([])
  const [bitly, setBitly] = useState('')
  const [buffer, setBuffer] = useState('')
  const [webhook, setWebhook] = useState('')
  const [profileId, setProfileId] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(()=>{ load() },[])

  async function load(){
    try {
      const [keysRes, settingsRes] = await Promise.all([
        axios.get(`${API}/api/keys`),
        axios.get(`${API}/api/settings`),
      ])
      setKeys(keysRes.data)
      const map = Object.fromEntries(settingsRes.data.map((s)=>[s.key,s.value]))
      setProfileId(map['buffer_profile_id']||'')
    } catch(e){
      console.error(e)
    }
  }

  async function saveKey(name, value){
    setSaving(true)
    try {
      await axios.post(`${API}/api/keys`, { name, value })
      await load()
    } finally {
      setSaving(false)
    }
  }

  async function saveSetting(key, value){
    setSaving(true)
    try {
      await axios.post(`${API}/api/settings`, { key, value })
      await load()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold mb-2">API Keys</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400">Bitly Token</label>
            <input type="password" value={bitly} onChange={e=>setBitly(e.target.value)} placeholder="bitly personal access token" />
            <div className="mt-2 flex gap-2">
              <button disabled={saving} onClick={()=>saveKey('bitly_token', bitly)}>Save</button>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-400">Buffer Token</label>
            <input type="password" value={buffer} onChange={e=>setBuffer(e.target.value)} placeholder="buffer access token" />
            <div className="mt-2 flex gap-2">
              <button disabled={saving} onClick={()=>saveKey('buffer_token', buffer)}>Save</button>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-gray-400">Webhook URL (Zapier/Make/n8n)</label>
            <input value={webhook} onChange={e=>setWebhook(e.target.value)} placeholder="https://hooks.zapier.com/..." />
            <div className="mt-2 flex gap-2">
              <button disabled={saving} onClick={()=>saveKey('webhook_url', webhook)}>Save</button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-2">Buffer Settings</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400">Profile ID</label>
            <input value={profileId} onChange={e=>setProfileId(e.target.value)} placeholder="buffer profile id" />
            <div className="mt-2 flex gap-2">
              <button disabled={saving} onClick={()=>saveSetting('buffer_profile_id', profileId)}>Save</button>
            </div>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-400">Stored keys are encrypted at rest with AES-256-GCM using your server MASTER_KEY.</div>
    </div>
  )
}