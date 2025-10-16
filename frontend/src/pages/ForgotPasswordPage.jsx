import React, { useState } from 'react'
import api from '../api'
import { toast } from 'react-toastify'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      toast.success(res.data.message || 'Email gửi thành công')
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
          <h3 className="mb-3">Quên mật khẩu</h3>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} required />
            </div>
            <button className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner" /> : 'Gửi email'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}
