import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GoogleLogin from './google-login'
import SignUpForm from './signup-form'
import { useAuth } from '../../hooks/use-auth'

export default function SignUpContainer() {
  const { signUp } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: '',
    avatarImage: null as File | null,
  })
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleAvatarChange = (file: File | null) => {
    setFormData({
      ...formData,
      avatarImage: file,
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await signUp(formData)
      navigate('/login')
    } catch (err) {
      console.error('Request failed', err)
    }
  }

  return (
    <div className="mx-auto my-16 max-w-[720px]">
      <h1 className="text-3xl font-bold">新規登録</h1>
      <GoogleLogin formClassName="mt-8" label="Googleで登録" />
      <div className="divider my-8">または</div>
      <SignUpForm
        formData={formData}
        onChange={handleChange}
        onAvatarChange={handleAvatarChange}
        onSubmit={handleSubmit}
      />
      <div className="mt-4 flex gap-4">
        <Link to="/" className="btn btn-neutral">
          前の画面に戻る
        </Link>
        <Link to="/login" className="btn btn-outline btn-primary">
          ログイン
        </Link>
      </div>
    </div>
  )
}
