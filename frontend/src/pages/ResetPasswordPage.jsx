import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'
import { toast } from 'react-toastify'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { token } = useParams()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [checking, setChecking] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const checkToken = async () => {
      try {
        await api.get(`/auth/reset/${token}`)
        setChecking(false)
      } catch {
        toast.error('Token không hợp lệ hoặc đã hết hạn')
        navigate('/forgot-password')
      }
    }
    checkToken()
  }, [token, navigate])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 8) return toast.error('Mật khẩu ít nhất 8 ký tự')
    if (password !== confirmPassword) return toast.error('Mật khẩu xác nhận không khớp')
    setSubmitting(true)
    try {
      const res = await api.post('/auth/reset-password', { token, password, confirmPassword })
      toast.success(res.data.message || 'Đặt lại mật khẩu thành công')
      navigate('/login')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Đã xảy ra lỗi')
    } finally {
      setSubmitting(false)
    }
  }

  if (checking) return <div className="text-center py-5"><span className="spinner" /></div>

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card p-4">
          <h3 className="mb-3">Đặt lại mật khẩu</h3>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Mật khẩu mới</label>
              <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} required minLength={8} />
            </div>
            <div className="mb-3">
              <label className="form-label">Xác nhận mật khẩu</label>
              <input type="password" className="form-control" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} required minLength={8} />
            </div>
            <button className="btn btn-primary" disabled={submitting}>{submitting ? <span className="spinner" /> : 'Cập nhật mật khẩu'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}
