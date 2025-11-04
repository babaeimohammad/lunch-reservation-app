
import React, { useState, useRef } from 'react';
import { User, Order, FoodItem } from '../types';
import StarRating from './shared/StarRating';
import Spinner from './shared/Spinner';

interface ProfileViewProps {
  user: User;
  orders: Order[];
  allFoodItems: FoodItem[];
  onUpdateUser: (user: User) => Promise<void>;
  onBack: () => void;
  onFeedback: (orderId: number, rating: number) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, orders, allFoodItems, onUpdateUser, onBack, onFeedback }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userPastOrders = orders ? orders.filter(o => o.userId === user.id && new Date(o.date) < new Date(new Date().setHours(0,0,0,0))) : [];

  const getFoodName = (foodId: number) => {
    return allFoodItems.find(item => item.id === foodId)?.name || 'غذای حذف شده';
  };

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

  const handleAvatarClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              onUpdateUser({ ...user, avatarUrl: reader.result as string });
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">پروفایل کاربری</h2>
        <button onClick={onBack} className="text-indigo-600 hover:text-indigo-800 font-semibold">
          &rarr; بازگشت به صفحه اصلی
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
             <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
             <div 
                className="relative w-24 h-24 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-4xl mx-auto mb-4 cursor-pointer group"
                onClick={handleAvatarClick}
              >
                {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover rounded-full" />
                ) : (
                    user.name.charAt(0)
                )}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-opacity">
                    <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">تغییر عکس</span>
                </div>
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

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-4">سابقه سفارشات</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-right min-w-[500px]">
                    <thead className="border-b-2 border-gray-200">
                    <tr>
                        <th className="p-2 font-semibold text-gray-600">تاریخ</th>
                        <th className="p-2 font-semibold text-gray-600">غذای سفارش داده شده</th>
                        <th className="p-2 font-semibold text-gray-600">امتیاز شما</th>
                    </tr>
                    </thead>
                    <tbody>
                    {userPastOrders.sort((a, b) => b.date.localeCompare(a.date)).map(order => (
                        <tr key={order.id} className="border-b border-gray-100">
                            <td className="p-3 whitespace-nowrap">{new Date(order.date).toLocaleDateString('fa-IR')}</td>
                            <td className="p-3">{getFoodName(order.foodId)}</td>
                            <td className="p-3">
                                <StarRating
                                    rating={order.feedback || 0}
                                    onRatingChange={(rating) => onFeedback(order.id, rating)}
                                />
                            </td>
                        </tr>
                    ))}
                    {userPastOrders.length === 0 && (
                        <tr>
                            <td colSpan={3} className="text-center text-gray-500 py-6">
                                هیچ سفارش ثبت شده‌ای در گذشته وجود ندارد.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
