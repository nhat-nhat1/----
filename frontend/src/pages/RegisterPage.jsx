import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { toast } from 'react-toastify'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', username: '' })
  const [loading, setLoading] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/register', form)
      toast.success(res.data.message || 'Đăng ký thành công')
      navigate('/verify-otp', { state: { email: form.email } })
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Đã xảy ra lỗi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card p-4">
          <h3 className="mb-3">Đăng ký</h3>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Tên người dùng</label>
              <input type="text" className="form-control" name="username" value={form.username} onChange={onChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Mật khẩu</label>
              <input type="password" className="form-control" name="password" value={form.password} onChange={onChange} required minLength={8} />
            </div>
            <div className="mb-3">
              <label className="form-label">Xác nhận mật khẩu</label>
              <input type="password" className="form-control" name="confirmPassword" value={form.confirmPassword} onChange={onChange} required minLength={8} />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Đăng ký'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
