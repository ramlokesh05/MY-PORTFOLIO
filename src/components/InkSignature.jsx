import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const MotionPath = motion.path

// Continuous pen-drawn calligraphic signature strokes for "Ram Lokesh"
const SIGNATURE_STROKES = [
  {
    d: 'M 64 26 C 58 46, 52 64, 46 82',
    duration: 0.52,
    delay: 0.2,
    width: 2.8,
  },
  {
    d: 'M 42 36 C 56 18, 92 20, 88 38 C 86 50, 62 52, 56 50 C 68 56, 74 74, 86 76 C 96 76, 104 62, 106 58 C 100 52, 92 58, 90 68 C 90 76, 100 78, 108 62 C 110 58, 108 74, 114 76 C 122 76, 124 56, 130 56 C 136 56, 132 76, 136 76 C 142 76, 146 56, 152 56 C 158 56, 154 76, 158 76 C 164 76, 168 56, 174 56 C 180 56, 176 76, 186 72',
    duration: 1.68,
    delay: 0.76,
    width: 2.5,
  },
  {
    d: 'M 206 32 C 216 20, 232 20, 230 28 C 228 38, 212 60, 204 74 C 198 84, 188 80, 194 72 C 200 66, 214 78, 230 75 C 238 74, 246 62, 244 56 C 240 52, 230 58, 228 68 C 226 76, 238 78, 246 64 C 248 60, 252 60, 258 58 C 268 46, 278 24, 276 20 C 272 18, 264 42, 256 76 C 264 64, 274 54, 278 58 C 280 62, 266 64, 264 66 C 270 68, 276 78, 286 74 C 294 70, 304 60, 300 56 C 294 52, 288 64, 290 72 C 292 78, 304 76, 312 66 C 318 60, 326 54, 326 58 C 326 64, 332 70, 324 76 C 318 78, 314 72, 322 68 C 332 62, 344 26, 344 20 C 340 16, 332 42, 328 76 C 334 62, 344 54, 350 58 C 354 62, 346 76, 358 75 C 374 74, 396 66, 418 60',
    duration: 2.08,
    delay: 2.6,
    width: 2.45,
  },
  {
    d: 'M 64 96 C 164 84, 296 82, 404 90',
    duration: 0.76,
    delay: 4.8,
    width: 1.75,
  },
]

export default function InkSignature() {
  const sigRef = useRef(null)
  const isInView = useInView(sigRef, { amount: 0.25 })

  return (
    <div
      ref={sigRef}
      className="w-full h-44 md:h-52 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 460 120"
        className="w-full max-w-[420px] h-32 md:h-36 text-[#4b2e1e] dark:text-[#f5e3c3] drop-shadow-[0_1px_0.6px_rgba(255,250,242,0.6)] dark:drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]"
        fill="none"
        aria-label="Signature of Ram Lokesh"
      >
        {SIGNATURE_STROKES.map((stroke) => (
          <MotionPath
            key={stroke.d}
            d={stroke.d}
            stroke="currentColor"
            strokeWidth={stroke.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              isInView
                ? {
                    pathLength: 1,
                    opacity: 1,
                    transition: {
                      pathLength: {
                        duration: stroke.duration,
                        delay: stroke.delay,
                        ease: [0.42, 0, 0.58, 1],
                      },
                      opacity: { duration: 0.12, delay: stroke.delay },
                    },
                  }
                : {
                    pathLength: 0,
                    opacity: 0,
                    transition: { duration: 0.05 },
                  }
            }
          />
        ))}
      </svg>
    </div>
  )
}
