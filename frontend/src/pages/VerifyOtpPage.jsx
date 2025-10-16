import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api'
import { toast } from 'react-toastify'

export default function VerifyOtpPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const emailFromState = state?.email || ''
  const [email, setEmail] = useState(emailFromState)
  const [otpCode, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(otpCode)) {
      toast.error('Mã OTP không hợp lệ')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/auth/verify-otp', { email, otpCode })
      toast.success(res.data.message || 'Xác thực thành công')
      navigate('/login')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Đã xảy ra lỗi')
    } finally {
      setLoading(false)
    }
  }

  const onResend = async () => {
    setResending(true)
    try {
      const res = await api.post('/auth/resend-otp', { email })
      toast.success(res.data.message || 'Đã gửi lại OTP')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Đã xảy ra lỗi')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card p-4">
          <h3 className="mb-3">Xác thực OTP</h3>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Mã OTP</label>
              <input type="text" className="form-control" value={otpCode} onChange={(e)=>setOtp(e.target.value)} placeholder="6 chữ số" required maxLength={6} />
            </div>
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner"/> : 'Xác thực'}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={onResend} disabled={resending}>{resending ? <span className="spinner"/> : 'Gửi lại OTP'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
