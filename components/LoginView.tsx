
import React, { useState } from 'react';
import { User, Role } from '../types';

interface LoginViewProps {
  users: User[];
  onLogin: (userId: number, password: string) => Promise<boolean>;
  onRegister: (name: string, role: Role) => void;
  onResetPassword: (userId: number) => Promise<boolean>;
}

const LoginView: React.FC<LoginViewProps> = ({ users, onLogin, onRegister, onResetPassword }) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(users.length > 0 ? users[0].id.toString() : '');
  const [password, setPassword] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const success = await onLogin(parseInt(selectedUserId, 10), password);
    if (!success) {
      setError('نام کاربری یا رمز عبور اشتباه است.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUserName.trim()) {
      onRegister(newUserName.trim(), Role.EMPLOYEE);
      setNewUserName('');
    }
  };
  
  const handlePasswordReset = async () => {
      if(!selectedUserId) {
          setError('لطفاً ابتدا نام خود را انتخاب کنید.');
          return;
      }
      setError('');
      setMessage('');
      const success = await onResetPassword(parseInt(selectedUserId, 10));
      if(success) {
          setMessage(`رمز عبور با موفقیت بازنشانی شد. رمز جدید شما '0000' است.`);
      } else {
          setError('خطا در بازنشانی رمز عبور. لطفاً دوباره تلاش کنید.');
      }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
        <div className="flex items-center gap-4 mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <h1 className="text-3xl font-bold text-gray-800">سیستم رزرو نهار رده</h1>
        </div>

      <div className="w-full max-w-md space-y-8">
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">ورود کاربران</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 mb-1">
                نام خود را انتخاب کنید
              </label>
              <select
                id="user-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md bg-gray-50 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="password-input" className="block text-sm font-medium text-gray-700">
                        رمز عبور
                    </label>
                    <button type="button" onClick={handlePasswordReset} className="text-xs text-indigo-600 hover:underline">
                        فراموشی رمز عبور
                    </button>
                </div>
              <input
                type="password"
                id="password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور خود را وارد کنید"
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            {message && <p className="text-sm text-green-600 text-center">{message}</p>}

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 transition-colors"
            >
              ورود
            </button>
          </form>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">ثبت نام کاربر جدید</h2>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="new-user-name" className="block text-sm font-medium text-gray-700 mb-1">
                نام و نام خانوادگی
              </label>
              <input
                type="text"
                id="new-user-name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="نام خود را وارد کنید"
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            <p className="text-xs text-center text-gray-500">کاربران جدید با رمز عبور پیش‌فرض '0000' و نقش "کارمند" ثبت می‌شوند.</p>
            <button
              type="submit"
              className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              ثبت نام
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
