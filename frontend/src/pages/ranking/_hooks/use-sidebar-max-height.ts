import { useEffect, useRef } from 'react'

// 画面が低くても消えてしまわないよう、最低限残すサイドバーの高さ(px)
const MIN_HEIGHT = 160

// 固定(sticky)されたサイドバーの下端が画面からはみ出さないよう、今の表示位置から高さの上限を求める
// 固定される前(ページ最上部)はサイドバーが下にあるため、その分だけ上限を小さくする
// 値は CSS 変数 --sidebar-max-h に入れ、広い画面でだけクラス側で使う
export const useSidebarMaxHeight = <T extends HTMLElement>(
  stickyTop: number,
  bottomGap: number,
  enabled: boolean,
) => {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return

    let frame = 0
    const update = () => {
      frame = 0
      const top = Math.max(el.getBoundingClientRect().top, stickyTop)
      el.style.setProperty(
        '--sidebar-max-h',
        `${Math.max(window.innerHeight - top - bottomGap, MIN_HEIGHT)}px`,
      )
    }
    // スクロールのたびに計算しないよう、1フレームに1回へまとめる
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      cancelAnimationFrame(frame)
    }
  }, [stickyTop, bottomGap, enabled])

  return ref
}
