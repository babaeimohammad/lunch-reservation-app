
import React, { useState, useRef, useMemo } from 'react';
import { DailyMenu, Order, User, FoodItem, Role } from '../types';
import { generateFoodDescription } from '../services/geminiService';
import Spinner from './shared/Spinner';
import StarRating from './shared/StarRating';
import * as api from '../services/api';

interface MenuManagerProps {
  selectedDate: string;
  menuHistory: DailyMenu[];
  allFoodItems: FoodItem[];
  setMenuHistory: React.Dispatch<React.SetStateAction<DailyMenu[]>>;
  setAllFoodItems: React.Dispatch<React.SetStateAction<FoodItem[]>>;
}

const MenuManager: React.FC<MenuManagerProps> = ({ selectedDate, menuHistory, setMenuHistory, allFoodItems, setAllFoodItems }) => {
  const [newFoodName, setNewFoodName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [newFoodImage, setNewFoodImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const menuForSelectedDate = menuHistory.find(m => m.date === selectedDate) || { date: selectedDate, items: [] };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, isEditing: boolean = false) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          if (isEditing && editingFood) {
            setEditingFood({ ...editingFood, imageUrl: result });
          } else {
            setNewFoodImage(result);
          }
        };
        reader.readAsDataURL(file);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFoodName.trim()) return;

    setIsLoading(true);
    try {
      const description = await generateFoodDescription(newFoodName);
      const newItem = await api.createFoodItem(newFoodName, description, newFoodImage);
      const updatedMenu = await api.addFoodToMenu(selectedDate, newItem.id);

      setAllFoodItems(prev => [...prev, newItem]);
      setMenuHistory(prev => {
          const existingMenuIndex = prev.findIndex(m => m.date === selectedDate);
          if (existingMenuIndex > -1) {
              return prev.map((m, index) => index === existingMenuIndex ? updatedMenu : m);
          }
          return [...prev, updatedMenu];
      });

      setNewFoodName('');
      setNewFoodImage(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Failed to add food item:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFood = async (foodId: number) => {
    const updatedMenu = await api.removeFoodFromMenu(selectedDate, foodId);
    setMenuHistory(prev => prev.map(m => m.date === selectedDate ? updatedMenu : m));
  };
  
  const handleSaveEdit = async () => {
    if (editingFood) {
      const updatedFood = await api.updateFoodItem(editingFood);
      setAllFoodItems(prev => prev.map(f => f.id === updatedFood.id ? updatedFood : f));
      setEditingFood(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-bold text-gray-800 mb-4">مدیریت منو برای تاریخ: {new Date(selectedDate).toLocaleDateString('fa-IR')}</h3>
      <form onSubmit={handleAdd} className="space-y-3 mb-4 p-4 bg-gray-50 rounded-lg">
        <input
          type="text"
          value={newFoodName}
          onChange={(e) => setNewFoodName(e.target.value)}
          placeholder="نام غذای جدید"
          className="w-full p-2 border border-gray-300 rounded-md"
        />
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => handleFileChange(e)}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          accept="image/*"
        />
        <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 flex items-center justify-center disabled:bg-indigo-400">
          {isLoading ? <Spinner /> : 'افزودن به منو'}
        </button>
      </form>

      <div className="space-y-2">
        {menuForSelectedDate.items.map(item => (
          <div key={item.id}>
            {editingFood && editingFood.id === item.id ? (
              <div className="p-3 bg-indigo-50 rounded-md space-y-2">
                  <input type="text" value={editingFood.name} onChange={e => setEditingFood({...editingFood, name: e.target.value})} className="p-2 border rounded-md w-full font-semibold"/>
                  <textarea value={editingFood.description} onChange={e => setEditingFood({...editingFood, description: e.target.value})} className="p-2 border rounded-md w-full text-sm text-gray-600" rows={3}/>
                   <div className="flex items-center gap-4">
                     <img src={editingFood.imageUrl} alt={editingFood.name} className="w-20 h-20 object-cover rounded-md"/>
                     <input type="file" onChange={(e) => handleFileChange(e, true)} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" accept="image/*" />
                   </div>
                  <div className="flex justify-end gap-2">
                    <button onClick={handleSaveEdit} className="text-green-600 font-semibold text-sm px-3 py-1 hover:bg-green-100 rounded">ذخیره</button>
                    <button onClick={() => setEditingFood(null)} className="text-gray-500 font-semibold text-sm px-3 py-1 hover:bg-gray-100 rounded">لغو</button>
                  </div>
              </div>
            ) : (
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                <div className="flex items-center gap-4">
                    <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-md flex-shrink-0" />
                    <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                </div>
                <div className="flex gap-4 flex-shrink-0">
                    <button onClick={() => setEditingFood(item)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">ویرایش</button>
                    <button onClick={() => handleRemoveFood(item.id)} className="text-red-500 hover:text-red-700 font-semibold text-sm">حذف</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {menuForSelectedDate.items.length === 0 && <p className="text-gray-500 text-center py-4">هنوز غذایی برای این روز ثبت نشده است.</p>}
      </div>
    </div>
  );
};


interface ReportViewProps {
  orders: Order[];
  users: User[];
  menuForDate: DailyMenu;
  selectedDate: string;
}

const ReportView: React.FC<ReportViewProps> = ({ orders, users, menuForDate, selectedDate }) => {
  const reportData = useMemo(() => {
      const dailyOrders = orders.filter(o => o.date === selectedDate);
      return dailyOrders.map(order => {
          const user = users.find(u => u.id === order.userId);
          const food = menuForDate.items.find(f => f.id === order.foodId);
          return {
              userName: user ? user.name : 'کاربر حذف شده',
              foodName: food ? food.name : 'غذای حذف شده',
              userId: order.userId,
          };
      }).sort((a, b) => a.userName.localeCompare(b.userName, 'fa'));
  }, [orders, users, menuForDate, selectedDate]);
  
  const totalEmployees = users.filter(u => u.role === 'کارمند').length;

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">گزارش سفارشات برای {new Date(selectedDate).toLocaleDateString('fa-IR')}</h3>
        <div className="mb-4 text-sm text-gray-600 flex justify-around">
            <span>کل کارمندان: {totalEmployees}</span>
            <span>سفارشات ثبت شده: {reportData.length}</span>
            <span>سفارش نداده: {totalEmployees - reportData.length}</span>
        </div>
      <table className="w-full text-right">
        {/* Table content from previous version */}
        <thead className="border-b-2 border-gray-200">
          <tr>
            <th className="p-2 font-semibold text-gray-600">نام کارمند</th>
            <th className="p-2 font-semibold text-gray-600">غذای انتخابی</th>
          </tr>
        </thead>
        <tbody>
          {reportData.map((item, index) => (
            <tr key={`${item.userId}-${index}`} className="border-b border-gray-100">
              <td className="p-3">{item.userName}</td>
              <td className="p-3">{item.foodName}</td>
            </tr>
          ))}
           {reportData.length === 0 && (
                <tr>
                    <td colSpan={2} className="text-center text-gray-500 py-6">
                        هیچ سفارشی برای این روز ثبت نشده است.
                    </td>
                </tr>
            )}
        </tbody>
      </table>
    </div>
  );
};


interface UserManagerProps {
    users: User[];
    currentUser: User;
    onAddUser: (name: string, role: Role) => void;
    onUpdateUser: (user: User) => void;
    onRemoveUser: (userId: number) => void;
}

const UserManager: React.FC<UserManagerProps> = ({ users, currentUser, onAddUser, onUpdateUser, onRemoveUser }) => {
    // This component remains largely the same, but now displays user avatars.
    const [editingUserId, setEditingUserId] = useState<number | null>(null);
    const [editedUser, setEditedUser] = useState<User | null>(null);
    const [newUserName, setNewUserName] = useState('');
    const [newUserRole, setNewUserRole] = useState<Role>(Role.EMPLOYEE);
  
    const handleAddUser = (e: React.FormEvent) => {
      e.preventDefault();
      if (newUserName.trim()) {
        onAddUser(newUserName.trim(), newUserRole);
        setNewUserName('');
        setNewUserRole(Role.EMPLOYEE);
      }
    };
    
    // other handlers (handleEdit, handleCancel, handleSave, handleRemove) are the same
    const handleEdit = (user: User) => {
      setEditingUserId(user.id);
      setEditedUser({ ...user });
    };
  
    const handleCancelEdit = () => {
      setEditingUserId(null);
      setEditedUser(null);
    };
  
    const handleSave = () => {
      if (editedUser) {
        onUpdateUser(editedUser);
        handleCancelEdit();
      }
    };
  
    const handleRemove = (userId: number) => {
      if (window.confirm('آیا از حذف این کاربر اطمینان دارید؟')) {
        onRemoveUser(userId);
      }
    };
  
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">مدیریت کاربران</h3>
        <form onSubmit={handleAddUser} className="flex flex-col sm:flex-row gap-2 mb-6 p-4 bg-gray-50 rounded-lg">
          <input type="text" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="نام کاربر جدید" className="flex-grow p-2 border border-gray-300 rounded-md" />
          <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value as Role)} className="p-2 border border-gray-300 rounded-md bg-white" >
            <option value={Role.EMPLOYEE}>{Role.EMPLOYEE}</option>
            <option value={Role.ADMIN}>{Role.ADMIN}</option>
          </select>
          <button type="submit" className="bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700">افزودن کاربر</button>
        </form>
  
        <div className="space-y-2">
          {users.map(user => (
            <div key={user.id}>
              {editingUserId === user.id && editedUser ? (
                <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-md gap-2 flex-wrap">
                    <div className="flex items-center gap-3 flex-grow min-w-[200px]">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold flex-shrink-0">
                           {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover rounded-full" /> : editedUser.name.charAt(0)}
                        </div>
                        <input type="text" value={editedUser.name} onChange={e => setEditedUser({...editedUser, name: e.target.value})} className="p-2 border rounded-md w-full"/>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                       <select value={editedUser.role} onChange={e => setEditedUser({...editedUser, role: e.target.value as Role})} className="p-2 border rounded-md">
                          <option value={Role.EMPLOYEE}>{Role.EMPLOYEE}</option>
                          <option value={Role.ADMIN}>{Role.ADMIN}</option>
                       </select>
                       <div className="flex gap-2">
                         <button onClick={handleSave} className="text-green-600 font-semibold text-sm px-2 py-1">ذخیره</button>
                         <button onClick={handleCancelEdit} className="text-gray-500 font-semibold text-sm px-2 py-1">لغو</button>
                       </div>
                   </div>
                </div>
              ) : (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold flex-shrink-0">
                        {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover rounded-full" /> : user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">ویرایش</button>
                    <button onClick={() => handleRemove(user.id)} disabled={user.id === currentUser.id} className="text-red-500 hover:text-red-700 font-semibold text-sm disabled:text-gray-400 disabled:cursor-not-allowed">حذف</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
};


interface AdminViewProps {
  users: User[];
  menuHistory: DailyMenu[];
  orders: Order[];
  allFoodItems: FoodItem[];
  setMenuHistory: React.Dispatch<React.SetStateAction<DailyMenu[]>>;
  setAllFoodItems: React.Dispatch<React.SetStateAction<FoodItem[]>>;
  currentUser: User;
  onAddUser: (name: string, role: Role) => void;
  onUpdateUser: (user: User) => void;
  onRemoveUser: (userId: number) => void;
}

const AdminView: React.FC<AdminViewProps> = (props) => {
  const [selectedDate, setSelectedDate] = useState(api.getYYYYMMDD(new Date()));
  const menuForSelectedDate = props.menuHistory.find(m => m.date === selectedDate) || { date: selectedDate, items: [] };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="mb-6 bg-white p-4 rounded-xl shadow-lg">
        <label htmlFor="date-picker" className="block text-sm font-medium text-gray-700 mb-2">
            انتخاب تاریخ برای مدیریت:
        </label>
        <input 
            type="date" 
            id="date-picker"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
        />
      </div>

      <MenuManager 
        selectedDate={selectedDate} 
        menuHistory={props.menuHistory}
        allFoodItems={props.allFoodItems}
        setMenuHistory={props.setMenuHistory}
        setAllFoodItems={props.setAllFoodItems}
      />
      <ReportView orders={props.orders} users={props.users} menuForDate={menuForSelectedDate} selectedDate={selectedDate} />
      {/* Feedback report can be enhanced with date filters as well */}
      {/* <FeedbackReport orders={props.orders} foodItems={props.allFoodItems} /> */}
      <UserManager 
        users={props.users} 
        currentUser={props.currentUser} 
        onAddUser={props.onAddUser} 
        onUpdateUser={props.onUpdateUser} 
        onRemoveUser={props.onRemoveUser}
       />
    </div>
  );
};

export default AdminView;
