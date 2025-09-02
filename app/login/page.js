"use client";
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const handleLogin = async (event) => {
    event.preventDefault();
    const email = event.target.email.value;
    const password = event.target.password.value;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert('Erro no login: ' + error.message);
    } else {
      window.location.href = '/dashboard';
    }
  };

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="w-full max-w-sm mx-auto overflow-hidden bg-gray-800 rounded-lg shadow-xl">
        <div className="px-6 py-8">
          <div className="flex justify-center mx-auto">
            <h2 className="text-2xl font-bold text-white">Nossa Plataforma</h2>
          </div>
          <h3 className="mt-4 text-xl font-medium text-center text-gray-200">Bem-vindo de volta</h3>
          <p className="mt-1 text-center text-gray-400">Acesse seu dashboard</p>
          <form onSubmit={handleLogin}>
            <div className="w-full mt-6">
              <input className="w-full px-4 py-2 text-white placeholder-gray-400 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" type="email" name="email" placeholder="Endereço de e-mail" required />
            </div>
            <div className="w-full mt-4">
              <input className="w-full px-4 py-2 text-white placeholder-gray-400 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" type="password" name="password" placeholder="Senha" required />
            </div>
            <div className="flex items-center justify-between mt-6">
              <button className="w-full px-6 py-2 text-sm font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring focus:ring-indigo-500 focus:ring-opacity-50" type="submit">Entrar</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}