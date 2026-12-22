import { useState, useEffect, useCallback, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { ArtNouveauRoom } from '../../scene/ArtNouveauRoom'
import { BlobCharacter } from '../../avatar/BlobCharacter'
import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { useTaskStore } from '../../store/taskStore'
import { MOCK_USERS } from '../../data/mockCohort'
import type { AvatarState } from '../../types'

function PlayerBlob({ avatar, revealed, isWinner }: { avatar: AvatarState; revealed: boolean; isWinner: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const targetPos = useRef(new THREE.Vector3(0, 0.4, 1.5))
  const hopPhase = useRef(0)
  const idleTimer = useRef(0)

  useFrame((state, delta) => {
    if (!ref.current) return
    if (revealed) {
      const target = isWinner ? new THREE.Vector3(-2.8, 0.85, -1.5) : new THREE.Vector3(2.6, 0.5, -1.0)
      ref.current.position.lerp(target, delta * 2)
      return
    }
    idleTimer.current += delta
    if (idleTimer.current > 5) {
      const t = state.clock.elapsedTime
      targetPos.current.set(Math.sin(t * 0.3) * 1.5, 0.4, Math.cos(t * 0.3) * 1.5 + 0.5)
    }
    ref.current.position.lerp(targetPos.current, delta * 3)
    hopPhase.current += delta * 8
    ref.current.position.y = targetPos.current.y + Math.abs(Math.sin(hopPhase.current)) * 0.15
  })

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const speed = 0.3
      const p = targetPos.current
      if (e.key === 'w' || e.key === 'ArrowUp') p.z -= speed
      if (e.key === 's' || e.key === 'ArrowDown') p.z += speed
      if (e.key === 'a' || e.key === 'ArrowLeft') p.x -= speed
      if (e.key === 'd' || e.key === 'ArrowRight') p.x += speed
      if (e.key === ' ') { hopPhase.current = Math.PI / 2 }
      const r = 3.5
      p.x = THREE.MathUtils.clamp(p.x, -r, r)
      p.z = THREE.MathUtils.clamp(p.z, -r, r)
      idleTimer.current = 0
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <group ref={ref} position={[0, 0.4, 1.5]}>
      <BlobCharacter avatar={avatar} squishable showName name="You"
        sleeping={revealed && isWinner} crowned={revealed && isWinner} />
    </group>
  )
}

function NpcBlob({ avatar, name, index, revealed, isWinner }: { avatar: AvatarState; name: string; index: number; revealed: boolean; isWinner: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const [faintState, setFaintState] = useState<'idle' | 'shudder' | 'faint' | 'seep'>('idle')

  useEffect(() => {
    if (!revealed || isWinner) return
    const delay = 1000 + index * 2000
    const t1 = setTimeout(() => setFaintState('shudder'), delay)
    const t2 = setTimeout(() => setFaintState('faint'), delay + 800)
    const t3 = setTimeout(() => setFaintState('seep'), delay + 1600)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [revealed, isWinner, index])

  useFrame((state, delta) => {
    if (!ref.current) return
    if (revealed) {
      if (isWinner) {
        ref.current.position.lerp(new THREE.Vector3(-2.8 + 0.5, 0.85, -1.3), delta * 2)
      } else {
        ref.current.position.lerp(new THREE.Vector3(2.4 + index * 0.3, 0.6, -0.8 + index * 0.15), delta * 2)
      }
      if (faintState === 'shudder') {
        ref.current.position.x += Math.sin(state.clock.elapsedTime * 50) * 0.01
      }
    } else {
      const t = state.clock.elapsedTime + index * 2
      const angle = t * 0.2 + (index / 5) * Math.PI * 2
      ref.current.position.set(Math.sin(angle) * 2, 0.4 + Math.abs(Math.sin(t * 2)) * 0.08, Math.cos(angle) * 2)
    }
  })

  return (
    <group ref={ref} position={[0, 0.4, 0]}>
      <BlobCharacter avatar={avatar} name={name} showName squishable
        sleeping={revealed && isWinner}
        fainting={faintState === 'faint'}
        seeping={faintState === 'seep'}
        crowned={revealed && isWinner}
        anonymous={false} />
    </group>
  )
}

function CCTVCamera({ active }: { active: boolean }) {
  const beamRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (beamRef.current) {
      beamRef.current.visible = active
      if (active) {
        const mat = beamRef.current.material as THREE.MeshStandardMaterial
        mat.opacity = 0.15 + Math.sin(state.clock.elapsedTime * 4) * 0.1
      }
    }
  })
  return (
    <group position={[4.5, 4.2, -2]} rotation={[0, -Math.PI / 4, 0]}>
      <mesh><boxGeometry args={[0.2, 0.15, 0.3]} /><meshStandardMaterial color="#333" metalness={0.6} /></mesh>
      <mesh position={[0, 0, 0.18]}><cylinderGeometry args={[0.05, 0.08, 0.15, 8]} rotation={[Math.PI / 2, 0, 0]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.08, 0.06, 0.1]}><sphereGeometry args={[0.015, 6, 6]} /><meshStandardMaterial color="red" emissive="red" emissiveIntensity={active ? 2 : 0.5} /></mesh>
      {/* Laser beam */}
      <mesh ref={beamRef} position={[-2, -2.5, 1.5]} rotation={[0.3, 0.5, 0]}>
        <cylinderGeometry args={[0.01, 0.15, 5, 8]} />
        <meshStandardMaterial color="#ff4d6d" transparent opacity={0.2} emissive="#ff4d6d" emissiveIntensity={2} />
      </mesh>
    </group>
  )
}

export function HubScreen() {
  const user = useAuthStore(s => s.user)!
  const addChai = useAuthStore(s => s.addChai)
  const incrementStreak = useAuthStore(s => s.incrementStreak)
  const setScreen = useAppStore(s => s.setScreen)
  const { dailyTask, postEntry, voteEntry, revealWinner, resetRound, initDaily } = useTaskStore()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [postText, setPostText] = useState('')
  const [mood, setMood] = useState<'dreamscape' | 'dim-eerie'>('dreamscape')

  useEffect(() => { initDaily(user.rollNumber) }, [initDaily, user.rollNumber])

  const npcBlobs = MOCK_USERS.slice(0, 5)
  const hasPosted = dailyTask?.entries.some(e => e.userId === user.id)
  const hasVoted = dailyTask?.entries.some(e => e.votedBy.includes(user.id))
  const isWinner = dailyTask?.revealed && dailyTask.winnerId === user.id
  const sortedEntries = dailyTask ? [...dailyTask.entries].sort((a, b) => b.votes - a.votes) : []

  const handlePost = () => {
    if (!postText.trim() || !dailyTask || hasPosted) return
    postEntry({
      userId: user.id, username: user.username, avatar: user.avatar,
      text: postText, votes: 0, votedBy: [], timestamp: Date.now(),
    })
    addChai(10)
    incrementStreak()
    setPostText('')
  }

  const handleReveal = () => {
    revealWinner()
    if (sortedEntries[0]?.userId === user.id) addChai(25)
  }

  const midnight = new Date()
  midnight.setHours(24, 0, 0, 0)
  const hoursLeft = Math.floor((midnight.getTime() - Date.now()) / 3600000)
  const minsLeft = Math.floor(((midnight.getTime() - Date.now()) % 3600000) / 60000)

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative' }}>
      {/* 3D Canvas */}
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas shadows camera={{ position: [0, 2, 4], fov: 50 }}
          style={{ background: mood === 'dreamscape' ? '#1a0f24' : '#0a0a12' }}>
          <fog attach="fog" args={[mood === 'dreamscape' ? '#1a0f24' : '#0a0a12', 3, 12]} />
          <ArtNouveauRoom />
          <PlayerBlob avatar={user.avatar} revealed={!!dailyTask?.revealed} isWinner={!!isWinner} />
          {npcBlobs.map((npc, i) => {
            const npcIsWinner = dailyTask?.revealed && dailyTask.winnerId === npc.id
            return (
              <NpcBlob key={npc.id} avatar={npc.avatar} name={npc.username} index={i}
                revealed={!!dailyTask?.revealed} isWinner={!!npcIsWinner} />
            )
          })}
          <CCTVCamera active={!!dailyTask?.revealed && !isWinner} />
          <OrbitControls enablePan={false} minDistance={1} maxDistance={4.8} minPolarAngle={0.22} maxPolarAngle={Math.PI * 0.54} dampingFactor={0.06} enableDamping />
        </Canvas>

        {/* Bottom pill */}
        <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 10 }}>
          <div className="glass" style={{ padding: '6px 14px', borderRadius: 20, fontSize: 11, color: '#a89bb2' }}>
            Drag to look 360 · WASD to move · Click blob to squish
          </div>
          <button onClick={() => setMood(mood === 'dreamscape' ? 'dim-eerie' : 'dreamscape')} className="btn-glass" style={{ padding: '6px 12px', fontSize: 11 }}>
            {mood === 'dreamscape' ? 'Dim Eerie' : 'Dreamscape'}
          </button>
          <button onClick={() => setDrawerOpen(!drawerOpen)} className="btn-glass" style={{ padding: '6px 12px', fontSize: 11 }}>Task Table</button>
          <button onClick={() => setScreen('home')} className="btn-glass" style={{ padding: '6px 12px', fontSize: 11 }}>Home</button>
        </div>
      </div>

      {/* Task drawer */}
      {drawerOpen && (
        <div className="glass-strong" style={{ width: 360, height: '100%', overflowY: 'auto', padding: 20, flexShrink: 0 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#ffcf87', marginBottom: 4 }}>
            {dailyTask?.category ? dailyTask.category.charAt(0).toUpperCase() + dailyTask.category.slice(1) + ' of the Day' : 'Daily Task'}
          </h3>
          <p style={{ fontSize: 13, color: '#f0e6f6', marginBottom: 8 }}>{dailyTask?.prompt}</p>
          <p style={{ fontSize: 11, color: '#a89bb2', marginBottom: 16 }}>Resets in {hoursLeft}h {minsLeft}m</p>

          {/* Post entry */}
          {!hasPosted && !dailyTask?.revealed && (
            <div style={{ marginBottom: 16 }}>
              <textarea value={postText} onChange={e => setPostText(e.target.value)} placeholder="Share your entry..."
                style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid rgba(177,118,194,0.3)', background: 'rgba(30,16,40,0.6)', color: 'white', fontSize: 13, resize: 'none', height: 60 }} />
              <button onClick={handlePost} className="btn-primary" style={{ width: '100%', marginTop: 6, fontSize: 13 }}>
                Post Entry (+10 Chai)
              </button>
            </div>
          )}
          {hasPosted && !dailyTask?.revealed && (
            <div style={{ marginBottom: 12, padding: 8, background: 'rgba(34,197,94,0.1)', borderRadius: 8, fontSize: 12, color: '#22c55e' }}>
              You've posted! Now vote on others below.
            </div>
          )}

          {/* Entries / Voting */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {sortedEntries.map((entry, i) => (
              <div key={entry.userId} style={{ padding: 10, background: 'rgba(30,16,40,0.4)', borderRadius: 10, border: dailyTask?.revealed && entry.userId === dailyTask.winnerId ? '2px solid #ffd700' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: dailyTask?.revealed ? '#f0e6f6' : '#b176c2' }}>
                    {dailyTask?.revealed ? entry.username : (user.anonymous ? `Anon #${i + 1}` : entry.username)}
                    {dailyTask?.revealed && entry.userId === dailyTask.winnerId && ' (Winner!)'}
                  </span>
                  <span style={{ fontSize: 12, color: '#ffcf87' }}>{entry.votes} votes</span>
                </div>
                <p style={{ fontSize: 13 }}>{entry.text}</p>
                {!dailyTask?.revealed && entry.userId !== user.id && !entry.votedBy.includes(user.id) && (
                  <button onClick={() => { voteEntry(entry.userId, user.id); addChai(2) }}
                    style={{ marginTop: 6, padding: '3px 12px', borderRadius: 6, background: 'rgba(240,141,184,0.3)', border: 'none', color: 'white', fontSize: 11, cursor: 'pointer' }}>
                    Vote (+2 Chai)
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Reveal */}
          {!dailyTask?.revealed && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleReveal} disabled={!hasPosted || !hasVoted} className="btn-primary"
                style={{ flex: 1, opacity: hasPosted && hasVoted ? 1 : 0.4, fontSize: 13 }}>
                Reveal Winner
              </button>
              <button onClick={handleReveal} className="btn-glass" style={{ fontSize: 11, padding: '8px 12px' }}>
                Quick Preview
              </button>
            </div>
          )}

          {dailyTask?.revealed && (
            <div style={{ marginTop: 12 }}>
              <div style={{ padding: 12, background: 'rgba(200,155,84,0.15)', borderRadius: 10, marginBottom: 12, textAlign: 'center' }}>
                <p style={{ color: '#ffd700', fontWeight: 800, fontSize: 16 }}>
                  {isWinner ? 'You won! +25 Chai' : `Winner: ${sortedEntries[0]?.username}`}
                </p>
              </div>
              <button onClick={() => resetRound(user.rollNumber)} className="btn-primary" style={{ width: '100%', fontSize: 13 }}>
                Play Again / New Round
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
