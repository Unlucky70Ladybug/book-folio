import { useContext, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Cookies from 'js-cookie'
import { AuthContext } from '../../providers/auth-provides'
import { useNotification } from '../../hooks/use-notification'

type Props = {
  formClassName?: string
  buttonClassName?: string
  label?: string
}

const GoogleLogin = ({
  formClassName,
  buttonClassName = 'btn btn-outline btn-lg w-full',
  label = 'Googleでログイン',
}: Props) => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { updateAuthStatus } = useContext(AuthContext)
  const { notify } = useNotification()
  // StrictModeなどでeffectが再実行されても、認証結果の処理と通知を1回だけにする
  const isHandled = useRef(false)

  // Google認証後、URLのパラメーターで渡された結果を受け取り、ログイン状態の更新と通知を行う
  useEffect(() => {
    if (isHandled.current) return

    // パラメーターを消したログイン画面へ戻し、再読み込みで通知が繰り返されないようにする
    const handleFailure = () => {
      notify(
        'Googleログインに失敗しました。登録済みの方はメールアドレスでログインしてください',
        'error',
      )
      navigate('/login', { replace: true })
    }

    if (searchParams.get('error') === 'oauth_failed') {
      isHandled.current = true
      handleFailure()
      return
    }

    const accessToken = searchParams.get('access-token')
    const client = searchParams.get('client')
    const uid = searchParams.get('uid')
    if (!accessToken || !client || !uid) return

    isHandled.current = true
    Cookies.set('_access_token', accessToken)
    Cookies.set('_client', client)
    Cookies.set('_uid', uid)

    updateAuthStatus()
      .then((user) => {
        if (!user) throw new Error('ユーザー情報を取得できませんでした')
        notify('ログインに成功しました', 'success')
        navigate('/bookshelf', { replace: true })
      })
      .catch(() => {
        handleFailure()
      })
  }, [searchParams, navigate, updateAuthStatus, notify])

  // OmniAuthはPOSTでしか認証を開始できないため、リンクではなくフォームで遷移する
  return (
    <form
      action={`${import.meta.env.VITE_API_URL}/auth/google_oauth2`}
      method="post"
      className={formClassName}
    >
      <input type="hidden" name="auth_origin_url" value={import.meta.env.VITE_FRONTEND_URL} />
      <button type="submit" className={buttonClassName}>
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        {label}
      </button>
    </form>
  )
}

export default GoogleLogin
