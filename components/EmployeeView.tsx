
import React, { useState, useEffect, useMemo } from 'react';
import { FoodItem, Order, User, DailyMenu } from '../types';
import StarRating from './shared/StarRating';

interface EmployeeViewProps {
  user: User;
  tomorrowMenu: DailyMenu;
  orders: Order[];
  onOrder: (foodId: number | null) => void;
  isOrderLocked: boolean;
  deadlineDate: Date;
  yesterdayDateStr: string;
  onFeedback: (orderId: number, rating: number) => void;
  allFoodItems: FoodItem[];
  foodRatings: { [foodId: number]: number };
}

const Notification: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => (
    <div className="fixed top-20 right-5 bg-green-500 text-white p-4 rounded-lg shadow-lg animate-bounce z-50">
        {message}
        <button onClick={onClose} className="mr-4 font-bold">X</button>
    </div>
);

const FoodCard: React.FC<{ item: FoodItem; onSelect: () => void; isSelected: boolean; isLocked: boolean; averageRating?: number; isPopular: boolean; }> = ({ item, onSelect, isSelected, isLocked, averageRating, isPopular }) => {
  const buttonClasses = isSelected
    ? 'bg-red-500 hover:bg-red-600'
    : 'bg-indigo-600 hover:bg-indigo-700';

  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 ${isSelected ? 'ring-4 ring-indigo-500 scale-105' : 'hover:shadow-xl'}`}>
      <div className="relative">
        <img className="h-48 w-full object-cover" src={item.imageUrl} alt={item.name} />
        {isPopular && <div className="absolute top-2 right-2 bg-yellow-400 text-gray-800 text-xs font-bold px-2 py-1 rounded-full">⭐ محبوب</div>}
      </div>
      <div className="p-6">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-xl font-bold text-gray-800">{item.name}</h3>
            {averageRating && averageRating > 0 && (
                <div className="flex items-center gap-1 text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                    <span className="font-bold">{averageRating.toFixed(1)}</span>
                    <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                </div>
            )}
        </div>
        <p className="text-gray-600 text-sm mb-4">{item.description}</p>
        <button
          onClick={onSelect}
          disabled={isLocked && !isSelected}
          className={`w-full text-white font-bold py-2 px-4 rounded-md transition-colors duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed ${buttonClasses}`}
        >
          {isSelected ? 'لغو انتخاب' : 'انتخاب غذا'}
        </button>
      </div>
    </div>
  );
};

const EmployeeView: React.FC<EmployeeViewProps> = ({ user, tomorrowMenu, orders, onOrder, isOrderLocked, deadlineDate, yesterdayDateStr, onFeedback, allFoodItems, foodRatings }) => {
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [remainingTime, setRemainingTime] = useState('');

  const yesterdaysOrder = orders.find(o => o.userId === user.id && o.date === yesterdayDateStr);
  const yesterdaysFood = yesterdaysOrder ? allFoodItems.find(item => item.id === yesterdaysOrder.foodId) : null;

  useEffect(() => {
    // ... countdown logic ...
    const calculateRemainingTime = () => {
        const now = new Date();
        const diff = deadlineDate.getTime() - now.getTime();

        if (diff <= 0) {
            setRemainingTime('مهلت ثبت یا ویرایش سفارش به پایان رسیده است.');
            return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        let timeStr = 'زمان باقی‌مانده: ';
        if (hours > 0) {
            timeStr += `${hours} ساعت و `;
        }
        timeStr += `${minutes} دقیقه`;

        setRemainingTime(timeStr);
    };

    calculateRemainingTime();
    const interval = setInterval(calculateRemainingTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [deadlineDate]);

  const tomorrowDate = tomorrowMenu.date;
  const userOrder = orders.find(o => o.userId === user.id && o.date === tomorrowDate);
  const orderedFood = userOrder ? allFoodItems.find(item => item.id === userOrder.foodId) : null;

  const handleSelect = (foodId: number) => {
    if (isOrderLocked) return;
    if (userOrder && userOrder.foodId === foodId) {
      onOrder(null); // Deselect
      setNotificationMessage('سفارش شما لغو شد.');
    } else {
      onOrder(foodId);
      setNotificationMessage('سفارش شما با موفقیت ثبت شد.');
    }
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };
  
  const handleFeedbackSubmit = (orderId: number, rating: number) => {
      onFeedback(orderId, rating);
      setNotificationMessage('امتیاز شما با موفقیت ثبت شد!');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
  }

  const sortedMenuItems = useMemo(() => {
    return [...tomorrowMenu.items].sort((a, b) => {
        const ratingA = foodRatings[a.id] || 0;
        const ratingB = foodRatings[b.id] || 0;
        return ratingB - ratingA;
    });
  }, [tomorrowMenu.items, foodRatings]);

  return (
    <div className="container mx-auto p-4 md:p-8">
      {showNotification && <Notification message={notificationMessage} onClose={() => setShowNotification(false)} />}
      
      {yesterdaysOrder && yesterdaysFood && !yesterdaysOrder.feedback && (
        <div className="mb-8 p-6 bg-white rounded-xl shadow-lg border-l-4 border-yellow-400">
            <h3 className="text-lg font-bold text-gray-800 mb-3">چطور بود؟ به ناهار دیروز امتیاز دهید!</h3>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="font-semibold">{yesterdaysFood.name}</p>
                <StarRating 
                    rating={0}
                    onRatingChange={(rating) => handleFeedbackSubmit(yesterdaysOrder.id, rating)}
                />
            </div>
        </div>
      )}

      {/* ... rest of the component ... */}
      {!userOrder && !isOrderLocked && (
        <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-lg shadow-md mb-8" role="alert">
          <div className="flex items-center">
            <svg className="fill-current h-6 w-6 text-blue-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M10 20a10 10 0 1 1 0-20 10 10 0 0 1 0 20zm-1-11v5h2v-5h-2zm0-4v2h2V5h-2z"/>
            </svg>
            <div>
              <p className="font-bold">یادآوری: سفارش ناهار فردا را ثبت کنید</p>
              <p className="text-sm"><strong>{remainingTime}</strong></p>
            </div>
          </div>
        </div>
      )}

      <div className="text-center mb-8 bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold text-gray-800">منوی ناهار فردا ({new Date(tomorrowDate).toLocaleDateString('fa-IR')})</h2>
        {isOrderLocked ? (
          <p className="mt-2 text-red-600 font-semibold">{remainingTime}</p>
        ) : (
          <p className="mt-2 text-green-600 font-semibold">{remainingTime}</p>
        )}
      </div>

      {sortedMenuItems.length === 0 ? (
          <div className="text-center text-gray-500 p-10 bg-white rounded-lg shadow-md">
              <p>منوی فردای کاری هنوز توسط مسئول تغذیه ثبت نشده است.</p>
          </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedMenuItems.map(item => (
            <FoodCard
                key={item.id}
                item={item}
                isSelected={!!userOrder && userOrder.foodId === item.id}
                onSelect={() => handleSelect(item.id)}
                isLocked={isOrderLocked}
                averageRating={foodRatings[item.id]}
                isPopular={(foodRatings[item.id] || 0) >= 4}
            />
            ))}
        </div>
      )}

      {orderedFood && (
        <div className="mt-12 p-6 bg-white rounded-xl shadow-lg border-2 border-indigo-500">
          <h3 className="text-xl font-bold text-center text-gray-800 mb-4">سفارش نهایی شما برای فردا</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <img className="h-32 w-32 object-cover rounded-lg shadow-md flex-shrink-0" src={orderedFood.imageUrl} alt={orderedFood.name} />
            <div className="text-center sm:text-right">
              <p className="text-2xl font-bold text-indigo-700">{orderedFood.name}</p>
              <p className="text-gray-600 mt-2">{orderedFood.description}</p>
              {isOrderLocked && (
                <p className="text-sm text-red-600 font-semibold mt-4">
                  این سفارش نهایی شده و قابل تغییر نیست.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeView;
