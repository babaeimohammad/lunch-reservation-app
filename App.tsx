
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import EmployeeView from './components/EmployeeView';
import AdminView from './components/AdminView';
import LoginView from './components/LoginView';
import ProfileView from './components/ProfileView';
import AdminProfileView from './components/AdminProfileView';
import { User, Role, FoodItem, Order, DailyMenu } from './types';
import * as api from './services/api';

const ORDER_DEADLINE_HOUR = 9;
const ORDER_DEADLINE_MINUTE = 0;

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [menuHistory, setMenuHistory] = useState<DailyMenu[]>([]);
    const [allFoodItems, setAllFoodItems] = useState<FoodItem[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [view, setView] = useState<'main' | 'profile' | 'adminProfile'>('main');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            const [users, menus, foodItems, ordersData] = await Promise.all([
                api.getUsers(),
                api.getMenuHistory(),
                api.getAllFoodItems(),
                api.getOrders(),
            ]);
            setAllUsers(users);
            setMenuHistory(menus);
            setAllFoodItems(foodItems);
            setOrders(ordersData);
            setIsLoading(false);
        };
        loadInitialData();
    }, []);

    const getTomorrowDate = () => {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        return tomorrow;
    }
    
    const deadlineDate = getTomorrowDate();
    deadlineDate.setHours(ORDER_DEADLINE_HOUR, ORDER_DEADLINE_MINUTE, 0, 0);

    const isOrderLocked = useMemo(() => new Date() > deadlineDate, [deadlineDate]);

    const foodRatings = useMemo(() => {
        const ratings: { [foodId: number]: { sum: number, count: number } } = {};
        orders.forEach(order => {
            if (order.feedback) {
                if (!ratings[order.foodId]) {
                    ratings[order.foodId] = { sum: 0, count: 0 };
                }
                ratings[order.foodId].sum += order.feedback;
                ratings[order.foodId].count++;
            }
        });

        const avgRatings: { [foodId: number]: number } = {};
        for (const foodId in ratings) {
            avgRatings[foodId] = ratings[foodId].sum / ratings[foodId].count;
        }
        return avgRatings;
    }, [orders]);

    const handleLogin = async (userId: number, password: string): Promise<boolean> => {
        const user = await api.login(userId, password);
        if (user) {
            setCurrentUser(user);
            setView('main');
            return true;
        }
        return false;
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    const handleOrder = async (foodId: number | null) => {
        if (isOrderLocked || !currentUser) return;
        const tomorrowDateStr = api.getYYYYMMDD(getTomorrowDate());
        
        const updatedOrders = await api.placeOrder(currentUser.id, tomorrowDateStr, foodId);
        setOrders(updatedOrders);
    };

    const handleFeedback = async (orderId: number, rating: number) => {
        const updatedOrder = await api.updateOrderFeedback(orderId, rating);
        if (updatedOrder) {
            setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
        }
    };

    const handleUpdateUser = async (user: User) => {
        const updatedUser = await api.updateUser(user);
        if (updatedUser) {
            setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
            if (currentUser && currentUser.id === updatedUser.id) {
                setCurrentUser(updatedUser);
            }
        }
    };

    const handleAddUser = async (name: string, role: Role, isRegistering: boolean = false) => {
        const newUser = await api.createUser(name, role);
        setAllUsers(prev => [...prev, newUser]);
        if (isRegistering) {
            setCurrentUser(newUser);
            setView('main');
        }
    };
    
    const handleRemoveUser = async (userId: number) => {
        if (currentUser && currentUser.id === userId) {
            alert("شما نمی توانید کاربر فعلی را حذف کنید.");
            return;
        }
        const success = await api.deleteUser(userId);
        if (success) {
            setAllUsers(prev => prev.filter(u => u.id !== userId));
            setOrders(prev => prev.filter(o => o.userId !== userId));
        }
    };

    const handleResetPassword = async (userId: number) => {
        return await api.resetPassword(userId);
    };
    
    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center">در حال بارگذاری...</div>;
    }

    if (!currentUser) {
        return <LoginView users={allUsers} onLogin={handleLogin} onRegister={(name, role) => handleAddUser(name, role, true)} onResetPassword={handleResetPassword} />;
    }

    const navigateToProfile = () => {
        if (currentUser.role === Role.ADMIN) {
            setView('adminProfile');
        } else {
            setView('profile');
        }
    };

    const renderMainView = () => {
        const tomorrowDateStr = api.getYYYYMMDD(getTomorrowDate());
        const tomorrowMenu = menuHistory.find(m => m.date === tomorrowDateStr) || { date: tomorrowDateStr, items: [] };

        if (currentUser.role === Role.EMPLOYEE) {
            const yesterdayDateStr = api.getYYYYMMDD(new Date(new Date().setDate(new Date().getDate() - 1)));
            return <EmployeeView 
                user={currentUser}
                tomorrowMenu={tomorrowMenu}
                orders={orders}
                onOrder={handleOrder}
                isOrderLocked={isOrderLocked}
                deadlineDate={deadlineDate}
                yesterdayDateStr={yesterdayDateStr}
                onFeedback={handleFeedback}
                allFoodItems={allFoodItems}
                foodRatings={foodRatings}
            />
        } else {
             return <AdminView
                users={allUsers}
                menuHistory={menuHistory}
                orders={orders}
                allFoodItems={allFoodItems}
                setMenuHistory={setMenuHistory}
                setAllFoodItems={setAllFoodItems}
                currentUser={currentUser}
                onAddUser={(name, role) => handleAddUser(name, role, false)}
                onUpdateUser={handleUpdateUser}
                onRemoveUser={handleRemoveUser}
            />
        }
    }

    return (
        <div className="bg-gray-50 min-h-screen">
            <Header user={currentUser} onLogout={handleLogout} onProfileClick={navigateToProfile} />
            <main>
                {view === 'profile' && (
                     <ProfileView 
                        user={currentUser}
                        orders={orders}
                        allFoodItems={allFoodItems}
                        onUpdateUser={handleUpdateUser}
                        onBack={() => setView('main')}
                        onFeedback={handleFeedback}
                     />
                )}
                {view === 'adminProfile' && (
                    <AdminProfileView
                        user={currentUser}
                        onUpdateUser={handleUpdateUser}
                        onBack={() => setView('main')}
                    />
                )}
                {view === 'main' && renderMainView()}
            </main>
        </div>
    );
};

export default App;
