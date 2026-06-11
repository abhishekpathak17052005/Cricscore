import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { Input } from '../components/ui/input.jsx';
import { Button } from '../components/ui/button.jsx';

export default function RegisterAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const response = await api.post('/auth/register-admin', form);
    localStorage.setItem('hpl_token', response.data.data.token);
    setMessage('Admin account created. Redirecting...');
    navigate('/');
  };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="text-sm uppercase tracking-[0.28em] text-hpl-gold">Admin Setup</div>
          <h1 className="mt-2 text-3xl font-semibold text-white">Register Admin</h1>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {message ? <div className="text-sm text-slate-300">{message}</div> : null}
            <Button className="w-full">Create Admin</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
