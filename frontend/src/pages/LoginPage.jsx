import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'
import { toast } from 'react-toastify'

export default function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      localStorage.setItem('token', res.data.token)
      toast.success('Đăng nhập thành công')
      navigate('/')
    } catch (err) {
      const data = err?.response?.data
      if (data?.requiresVerification) {
        toast.error('Tài khoản chưa xác thực')
        navigate('/verify-otp', { state: { email: form.email } })
      } else {
        toast.error(data?.message || 'Đã xảy ra lỗi')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card p-4">
          <h3 className="mb-3">Đăng nhập</h3>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" name="email" value={form.email} onChange={onChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Mật khẩu</label>
              <input type="password" className="form-control" name="password" value={form.password} onChange={onChange} required />
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <button className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner" /> : 'Đăng nhập'}</button>
              <Link to="/forgot-password">Quên mật khẩu?</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
