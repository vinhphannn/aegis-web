import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { PageMeta } from '../components/PageMeta'
import { FC_PORTS, type FcPort, type FirmwareMode, type PortCategory } from '../data/fcPorts'
import './FcPinoutPage.css'

interface PortVisualEntry {
  meshes: THREE.Mesh[]
  boxMesh: THREE.Mesh
  boxLine: THREE.LineSegments
}

const CATEGORIES: Array<{ id: 'all' | PortCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'esc', label: 'ESC' },
  { id: 'radio', label: 'RX/GPS/VTX' },
  { id: 'led', label: 'LED/Còi' },
  { id: 'sensor', label: 'Cảm biến' },
  { id: 'debug', label: 'USB/SD/Debug' },
]

export function FcPinoutPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialFw: FirmwareMode = searchParams.get('fw') === 'betaflight' ? 'betaflight' : 'px4'

  const [activeFw, setActiveFw] = useState<FirmwareMode>(initialFw)
  const [selectedId, setSelectedId] = useState<string>('J10')
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<'all' | PortCategory>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [loadText, setLoadText] = useState<string>('Đang tải mô hình 3D KiCad (aegis-fc.glb)...')
  const [isLoaded, setIsLoaded] = useState<boolean>(false)
  const [copied, setCopied] = useState<boolean>(false)
  const [tooltipState, setTooltipState] = useState<{
    visible: boolean
    x: number
    y: number
    port: FcPort | null
  }>({ visible: false, x: 0, y: 0, port: null })

  const containerRef = useRef<HTMLDivElement | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const portMeshesRef = useRef<Map<string, PortVisualEntry>>(new Map())
  const selectedIdRef = useRef<string>(selectedId)
  const hoveredIdRef = useRef<string | null>(hoveredId)

  selectedIdRef.current = selectedId
  hoveredIdRef.current = hoveredId

  const portById = useMemo(() => new Map(FC_PORTS.map(p => [p.id, p])), [])

  const filteredPorts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return FC_PORTS.filter(p => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false
      if (!q) return true
      const blob = `${p.id} ${p.name} ${p.connector} ${p.summary} ${p.pins.map(x => `${x.signal} ${x.mcu}`).join(' ')}`.toLowerCase()
      return blob.includes(q)
    })
  }, [activeCategory, searchQuery])

  const selectedPort = portById.get(selectedId) ?? FC_PORTS[0]

  const updateHighlights = () => {
    const sel = selectedIdRef.current
    const hov = hoveredIdRef.current

    for (const [id, entry] of portMeshesRef.current.entries()) {
      const isSelected = id === sel
      const isHovered = id === hov

      for (const m of entry.meshes) {
        const mat = m.material as THREE.MeshStandardMaterial
        if (!mat || !mat.emissive) continue
        if (isHovered) {
          mat.emissive.setHex(0xf59e0b)
          mat.emissiveIntensity = 1.6
        } else if (isSelected) {
          mat.emissive.setHex(0x38bdf8)
          mat.emissiveIntensity = 1.3
        } else {
          mat.emissive.copy(m.userData.origEmissive as THREE.Color)
          mat.emissiveIntensity = (m.userData.origEmissiveIntensity as number) ?? 0
        }
      }

      const color = isHovered ? 0xf59e0b : 0x38bdf8
      const boxMat = entry.boxMesh.material as THREE.MeshBasicMaterial
      const lineMat = entry.boxLine.material as THREE.LineBasicMaterial
      boxMat.color.setHex(color)
      lineMat.color.setHex(color)

      if (isHovered || isSelected) {
        boxMat.opacity = isHovered ? 0.22 : 0.16
        lineMat.opacity = 0.95
      } else {
        boxMat.opacity = 0.0
        lineMat.opacity = 0.0
      }
    }
  }

  useEffect(() => {
    updateHighlights()
  }, [selectedId, hoveredId])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.001,
      2,
    )
    camera.position.set(0.025, 0.055, 0.045)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 0.02
    controls.maxDistance = 0.25
    controlsRef.current = controls

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.3))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8)
    keyLight.position.set(0.08, 0.15, 0.08)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.1)
    rimLight.position.set(-0.08, -0.15, -0.06)
    scene.add(rimLight)

    const raycastTargets: THREE.Object3D[] = []
    const portMeshes = new Map<string, PortVisualEntry>()
    portMeshesRef.current = portMeshes

    const registerPortNode = (port: FcPort, node: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(node)
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      box.getSize(size)
      box.getCenter(center)

      const pad = 0.0008
      const hitGeo = new THREE.BoxGeometry(
        Math.max(size.x, 0.0025) + pad,
        Math.max(size.y, 0.002) + pad,
        Math.max(size.z, 0.0025) + pad,
      )
      const hitMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
      const hitBox = new THREE.Mesh(hitGeo, hitMat)
      hitBox.position.copy(center)
      hitBox.userData = { portId: port.id }
      scene.add(hitBox)
      raycastTargets.push(hitBox)

      const edges = new THREE.EdgesGeometry(hitGeo)
      const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
      const line = new THREE.LineSegments(edges, lineMat)
      hitBox.add(line)

      const meshes: THREE.Mesh[] = []
      node.traverse(child => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh
          const origMat = mesh.material as THREE.MeshStandardMaterial
          if (origMat && origMat.clone) {
            const mat = origMat.clone()
            mesh.material = mat
            mesh.userData.origEmissive = mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000)
            mesh.userData.origEmissiveIntensity = mat.emissiveIntensity ?? 0
            meshes.push(mesh)
          }
        }
      })

      portMeshes.set(port.id, { meshes, boxMesh: hitBox, boxLine: line })
    }

    const loader = new GLTFLoader()
    const modelUrl = `${import.meta.env.BASE_URL}models/aegis-fc.glb`
    loader.load(
      modelUrl,
      gltf => {
        const model = gltf.scene
        const rootBox = new THREE.Box3().setFromObject(model)
        const rootCenter = new THREE.Vector3()
        rootBox.getCenter(rootCenter)
        model.position.sub(rootCenter)
        scene.add(model)

        for (const port of FC_PORTS) {
          if (port.posOverride && port.sizeOverride) {
            const g = new THREE.BoxGeometry(...port.sizeOverride)
            const m = new THREE.MeshStandardMaterial({
              color: 0xffffff,
              emissive: 0x22c55e,
              emissiveIntensity: 0.9,
              transparent: true,
              opacity: 0.85,
            })
            const marker = new THREE.Mesh(g, m)
            marker.position.set(...port.posOverride)
            scene.add(marker)
            registerPortNode(port, marker)
          } else {
            const obj = model.getObjectByName(port.id)
            if (obj) registerPortNode(port, obj)
          }
        }

        setIsLoaded(true)
        updateHighlights()
      },
      xhr => {
        if (xhr.total) {
          const pct = Math.round((xhr.loaded / xhr.total) * 100)
          setLoadText(`Đang tải mô hình 3D KiCad (aegis-fc.glb)... ${pct}%`)
        }
      },
      err => {
        setLoadText(`Lỗi tải aegis-fc.glb: ${err instanceof Error ? err.message : String(err)}`)
      },
    )

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let pointerDownPos = { x: 0, y: 0 }

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(raycastTargets, false)
      const newHover = hits.length > 0 ? (hits[0].object.userData.portId as string) : null

      if (newHover !== hoveredIdRef.current) {
        setHoveredId(newHover)
        renderer.domElement.style.cursor = newHover ? 'pointer' : 'grab'
      }

      if (newHover) {
        const p = portById.get(newHover) ?? null
        setTooltipState({
          visible: true,
          x: e.clientX - rect.left + 14,
          y: e.clientY - rect.top + 14,
          port: p,
        })
      } else {
        setTooltipState(prev => (prev.visible ? { ...prev, visible: false } : prev))
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y)
      if (dist < 5 && hoveredIdRef.current) {
        setSelectedId(hoveredIdRef.current)
      }
    }

    const onResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      const sel = selectedIdRef.current
      if (sel && portMeshes.has(sel) && sel !== hoveredIdRef.current) {
        const entry = portMeshes.get(sel)!
        ;(entry.boxMesh.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.08 * Math.sin(t * 4)
      }
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
    }
  }, [portById])

  const setCameraView = (x: number, y: number, z: number) => {
    if (!cameraRef.current || !controlsRef.current) return
    cameraRef.current.position.set(x, y, z)
    controlsRef.current.target.set(0, 0, 0)
    controlsRef.current.update()
  }

  const handleSelectPort = (port: FcPort) => {
    setSelectedId(port.id)
    if (cameraRef.current) {
      if (port.side === 'TOP' && cameraRef.current.position.y < 0) {
        setCameraView(0, 0.068, 0.015)
      } else if (port.side === 'BOTTOM' && cameraRef.current.position.y > 0) {
        setCameraView(0, -0.068, 0.015)
      }
    }
  }

  const handleSwitchFw = (fw: FirmwareMode) => {
    setActiveFw(fw)
    setSearchParams({ fw }, { replace: true })
  }

  const isPx4 = activeFw === 'px4'
  const effStatus = isPx4 && selectedPort.px4Status ? selectedPort.px4Status : selectedPort.status
  const statusText = effStatus === 'ok' ? 'Hoạt động tốt' : effStatus === 'warn' ? 'Không sử dụng' : 'Lỗi phần cứng'
  const summaryText = isPx4 && selectedPort.px4Summary ? selectedPort.px4Summary : selectedPort.summary
  const guideItems = isPx4 ? selectedPort.px4 : selectedPort.betaflight
  const codeText = isPx4 ? selectedPort.px4Params : selectedPort.cli

  const handleCopy = () => {
    if (!codeText) return
    navigator.clipboard.writeText(codeText)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="fc-pinout-page">
      <PageMeta
        title="AEGIS FC 3D Pinout & Setup Guide"
        description="Interactive 3D pinout and configuration guide for AEGIS FC v1 (PX4 & Betaflight)."
        path="/docs/fc/pinout"
      />

      <aside className="fc-pinout-left">
        <div className="fc-pinout-brand">
          <h1>
            Aegis-FC V1.0 <span className="fc-pinout-badge">3D Guide</span>
          </h1>
          <p className="fc-pinout-sub">
            Target: <code>{isPx4 ? 'aegis_fc-v1_default' : 'AEGIS_FC_H743'}</code>
          </p>
          <div className="fc-fw-switch">
            <button
              type="button"
              className={`fc-fw-btn px4${isPx4 ? ' active' : ''}`}
              onClick={() => handleSwitchFw('px4')}
            >
              PX4 Autopilot
            </button>
            <button
              type="button"
              className={`fc-fw-btn${!isPx4 ? ' active' : ''}`}
              onClick={() => handleSwitchFw('betaflight')}
            >
              Betaflight
            </button>
          </div>
        </div>

        <div className="fc-pinout-filters">
          <input
            className="fc-search-box"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm cổng, chân MCU, UART..."
          />
          <div className="fc-filter-pills">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`fc-pill${activeCategory === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="fc-port-list">
          {filteredPorts.map(p => {
            const dotStatus = isPx4 && p.px4Status ? p.px4Status : p.status
            return (
              <div
                key={p.id}
                className={`fc-port-item${p.id === selectedId ? ' active' : ''}`}
                onClick={() => handleSelectPort(p)}
                onMouseEnter={() => setHoveredId(p.id)}
                onMouseLeave={() => setHoveredId(prev => (prev === p.id ? null : prev))}
              >
                <div className="fc-port-item-left">
                  <span className={`fc-dot ${dotStatus}`} />
                  <span className="fc-port-id">{p.id}</span>
                  <span className="fc-port-name" title={p.name}>
                    {p.name}
                  </span>
                </div>
                <span className="fc-side-tag">{p.side}</span>
              </div>
            )
          })}
        </div>
      </aside>

      <main className="fc-viewport-wrap">
        <div className="fc-toolbar">
          <button type="button" className="fc-view-btn" onClick={() => setCameraView(0, 0.07, 0.008)}>
            Mặt Trên (Top)
          </button>
          <button type="button" className="fc-view-btn" onClick={() => setCameraView(0, -0.07, 0.008)}>
            Mặt Dưới (Bottom)
          </button>
          <button type="button" className="fc-view-btn" onClick={() => setCameraView(0.025, 0.055, 0.045)}>
            Góc Nghiêng 3D
          </button>
        </div>
        <div ref={containerRef} className="fc-canvas-container" />
        {tooltipState.visible && tooltipState.port && (
          <div className="fc-hover-tooltip" style={{ left: tooltipState.x, top: tooltipState.y }}>
            <strong>{tooltipState.port.id}</strong> - {tooltipState.port.name}{' '}
            <span style={{ color: '#8b9bb4' }}>({tooltipState.port.side})</span>
          </div>
        )}
        {!isLoaded && <div className="fc-loading-overlay">{loadText}</div>}
        <div className="fc-hint-bar">
          Di chuột lên cổng trên mạch để làm sáng · Click để khóa &amp; xem hướng dẫn · Kéo để xoay 360°
        </div>
      </main>

      <aside className="fc-pinout-right" data-selectable>
        <div className="fc-detail-header">
          <div className="fc-detail-meta">
            <span className="fc-detail-id">{selectedPort.id}</span>
            <span className="fc-detail-chip">{selectedPort.connector}</span>
            <span className="fc-detail-chip">Mặt {selectedPort.side}</span>
            <span className={`fc-status-chip ${effStatus}`}>{statusText}</span>
          </div>
          <h2 className="fc-detail-title">{selectedPort.name}</h2>
          <p className="fc-detail-summary">{summaryText}</p>
        </div>

        {selectedPort.pins.length > 0 && (
          <div>
            <h3 className="fc-section-title">Sơ đồ chân (Pinout)</h3>
            <table className="fc-pin-table">
              <thead>
                <tr>
                  <th>Pin</th>
                  <th>Tín hiệu</th>
                  <th>Chân MCU</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {selectedPort.pins.map((r, idx) => (
                  <tr key={idx}>
                    <td className="fc-mono">{r.pin}</td>
                    <td>
                      <strong>{r.signal}</strong>
                    </td>
                    <td className="fc-mono">{r.mcu}</td>
                    <td style={{ color: '#9fb0c9' }}>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {guideItems.length > 0 && (
          <div>
            <h3 className="fc-section-title">
              {isPx4 ? 'Cách cấu hình trên PX4 (QGroundControl)' : 'Cách cấu hình trên Betaflight'}
            </h3>
            <ul className="fc-guide-list">
              {guideItems.map((g, idx) => (
                <li key={idx}>{g}</li>
              ))}
            </ul>
          </div>
        )}

        {codeText && (
          <div className="fc-cli-box">
            <div className="fc-cli-head">
              <span>{isPx4 ? 'PX4 Parameters / NSH Tham khảo' : 'Betaflight CLI Tham khảo'}</span>
              <button type="button" className="fc-copy-btn" onClick={handleCopy}>
                {copied ? 'Đã copy!' : 'Copy'}
              </button>
            </div>
            <pre className="fc-cli-code">{codeText}</pre>
          </div>
        )}
      </aside>
    </div>
  )
}
