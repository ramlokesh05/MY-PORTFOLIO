import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import typefaceData from 'three/examples/fonts/helvetiker_bold.typeface.json'

function createBrushedMetalMaps() {
  const size = 256
  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')

  rCtx.fillStyle = '#181818'
  rCtx.fillRect(0, 0, size, size)

  // Subtle horizontal brushed micro-scratches
  for (let i = 0; i < 900; i += 1) {
    const y = Math.random() * size
    const x = Math.random() * size
    const len = 18 + Math.random() * 64
    const alpha = 0.04 + Math.random() * 0.1
    rCtx.strokeStyle = `rgba(255, 255, 255, ${alpha})`
    rCtx.lineWidth = 0.6
    rCtx.beginPath()
    rCtx.moveTo(x, y)
    rCtx.lineTo(x + len, y + (Math.random() - 0.5) * 1.2)
    rCtx.stroke()
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(3, 3)

  return { roughnessMap }
}

export default function MetallicText3D({
  text,
  variant = 'silver',
  className = '',
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const reduceMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100)
    camera.position.set(0, 0, 10)

    // Studio key, rim & fill lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
    keyLight.position.set(4, 6, 6)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(
      variant === 'gold' ? 0xffe4a0 : 0xdbeafe,
      2.2
    )
    rimLight.position.set(-5, -3, 4)
    scene.add(rimLight)

    const { roughnessMap } = createBrushedMetalMaps()

    const material = new THREE.MeshPhysicalMaterial(
      variant === 'gold'
        ? {
            color: new THREE.Color(0xffcf56),
            metalness: 1.0,
            roughness: 0.12,
            roughnessMap,
            bumpMap: roughnessMap,
            bumpScale: 0.004,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            envMapIntensity: 2.4,
          }
        : {
            color: new THREE.Color(0xe6ecf2),
            metalness: 1.0,
            roughness: 0.08,
            roughnessMap,
            bumpMap: roughnessMap,
            bumpScale: 0.003,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            envMapIntensity: 2.3,
          }
    )

    const loader = new FontLoader()
    const font = loader.parse(typefaceData)
    const geometry = new TextGeometry(text, {
      font,
      size: 1.4,
      depth: 0.26,
      curveSegments: 12,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.022,
      bevelOffset: 0,
      bevelSegments: 5,
    })
    geometry.computeBoundingBox()
    geometry.center()

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    const fitCamera = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()

      const box = geometry.boundingBox
      if (box) {
        const textWidth = box.max.x - box.min.x
        const textHeight = box.max.y - box.min.y
        const fovRad = THREE.MathUtils.degToRad(camera.fov)
        const distH = (textHeight / 2) / Math.tan(fovRad / 2)
        const distW = (textWidth / 2) / (Math.tan(fovRad / 2) * camera.aspect)
        camera.position.z = Math.max(distH, distW) * 1.18
      }
    }
    fitCamera()

    const targetRot = { x: 0, y: 0 }
    const currentRot = { x: 0, y: 0 }
    let raf = 0
    let alive = true

    const onPointerMove = (e) => {
      if (reduceMotion) return
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      targetRot.y = nx * 0.14
      targetRot.x = -ny * 0.08
      keyLight.position.set(4 + nx * 4, 6 - ny * 3, 6)
    }

    const animate = () => {
      if (!alive) return
      currentRot.x += (targetRot.x - currentRot.x) * 0.08
      currentRot.y += (targetRot.y - currentRot.y) * 0.08
      mesh.rotation.x = currentRot.x
      mesh.rotation.y = currentRot.y
      renderer.render(scene, camera)
      if (!reduceMotion) raf = requestAnimationFrame(animate)
    }

    const resizeObserver = new ResizeObserver(fitCamera)
    resizeObserver.observe(container)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    animate()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      geometry.dispose()
      material.dispose()
      roughnessMap.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [text, variant])

  return (
    <span className={`relative inline-block align-baseline ${className}`}>
      <span
        ref={containerRef}
        aria-hidden="true"
        className="block w-full h-[1.25em] min-w-[4ch]"
      />
      <span className="absolute inset-0 flex items-center justify-center text-transparent select-text pointer-events-auto">
        {text}
      </span>
    </span>
  )
}
