
import React, { useState } from 'react';
import { User } from '../types';
import Spinner from './shared/Spinner';

interface AdminProfileViewProps {
  user: User;
  onUpdateUser: (user: User) => Promise<void>;
  onBack: () => void;
}

const AdminProfileView: React.FC<AdminProfileViewProps> = ({ user, onUpdateUser, onBack }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (newPassword.length < 4) {
      setMessage({ text: 'رمز عبور باید حداقل ۴ کاراکتر باشد.', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'رمزهای عبور با یکدیگر مطابقت ندارند.', type: 'error' });
      return;
    }
    setIsSaving(true);
    await onUpdateUser({ ...user, password: newPassword });
    setIsSaving(false);
    setMessage({ text: 'رمز عبور با موفقیت تغییر کرد.', type: 'success' });
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">پروفایل مدیر</h2>
        <button onClick={onBack} className="text-indigo-600 hover:text-indigo-800 font-semibold">
          &rarr; بازگشت به پنل مدیریت
        </button>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <div className="relative w-24 h-24 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-4xl mx-auto mb-4">
                {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover rounded-full" />
                ) : (
                    user.name.charAt(0)
                )}
            </div>
            <h3 className="text-xl font-bold text-gray-800">{user.name}</h3>
            <p className="text-gray-500">{user.role}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-4">تغییر رمز عبور</h3>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700" htmlFor="new-password">رمز عبور جدید</label>
                <input
                  type="password"
                  id="new-password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700" htmlFor="confirm-password">تکرار رمز عبور جدید</label>
                <input
                  type="password"
                  id="confirm-password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              {message && (
                <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>{message.text}</p>
              )}
              <button type="submit" disabled={isSaving} className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 flex items-center justify-center disabled:bg-indigo-400">
                {isSaving ? <Spinner /> : 'ذخیره رمز عبور'}
              </button>
            </form>
          </div>
      </div>
    </div>
  );
};

export default AdminProfileView;
