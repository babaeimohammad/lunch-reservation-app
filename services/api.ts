
import { User, Role, FoodItem, Order, DailyMenu } from '../types';

// --- MOCK DATA FOR INITIAL SEEDING ---
const INITIAL_USERS: User[] = [
  { id: 1, name: 'نسیم بنی کمالی', role: Role.EMPLOYEE, password: '0000', avatarUrl: null },
  { id: 2, name: 'امید عسگری', role: Role.EMPLOYEE, password: '0000', avatarUrl: null },
  { id: 3, name: 'امیرحسین ناصری', role: Role.EMPLOYEE, password: '0000', avatarUrl: null },
  { id: 11, name: 'محمد بابائی', role: Role.ADMIN, password: '0000', avatarUrl: null },
];

const INITIAL_FOOD_ITEMS: FoodItem[] = [
    { id: 101, name: 'چلوکباب کوبیده', description: 'کباب کوبیده همراه با برنج زعفرانی، گوجه کبابی و نان تازه.', imageUrl: 'https://picsum.photos/seed/kubideh/400/300' },
    { id: 102, name: 'جوجه کباب', description: 'جوجه کباب زعفرانی با استخوان، همراه با برنج و لیمو تازه.', imageUrl: 'https://picsum.photos/seed/joojeh/400/300' },
    { id: 103, name: 'قورمه سبزی', description: 'خورشت سنتی ایرانی با سبزیجات معطر، لوبیا و تکه‌های گوشت.', imageUrl: 'https://picsum.photos/seed/ghormeh/400/300' },
];

export const getYYYYMMDD = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const TOMORROW_DATE_STR = getYYYYMMDD(tomorrow);

const INITIAL_MENU_HISTORY: DailyMenu[] = [
    { date: TOMORROW_DATE_STR, items: INITIAL_FOOD_ITEMS },
];

const INITIAL_ORDERS: Order[] = [];

// --- LOCALSTORAGE API ---

const DB_KEY = 'lunch_app_db';

interface Database {
    users: User[];
    foodItems: FoodItem[];
    menuHistory: DailyMenu[];
    orders: Order[];
    nextUserId: number;
    nextFoodId: number;
    nextOrderId: number;
}

const simulateDelay = (ms: number = 200) => new Promise(res => setTimeout(res, ms));

const getDB = (): Database => {
    const dbString = localStorage.getItem(DB_KEY);
    if (dbString) {
        return JSON.parse(dbString);
    }
    // Seed initial data
    const initialDB: Database = {
        users: INITIAL_USERS,
        foodItems: INITIAL_FOOD_ITEMS,
        menuHistory: INITIAL_MENU_HISTORY,
        orders: INITIAL_ORDERS,
        nextUserId: 20,
        nextFoodId: 200,
        nextOrderId: 10,
    };
    localStorage.setItem(DB_KEY, JSON.stringify(initialDB));
    return initialDB;
}

const saveDB = (db: Database) => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// --- API FUNCTIONS ---

export const login = async (userId: number, password: string):Promise<User | null> => {
    await simulateDelay();
    const db = getDB();
    const user = db.users.find(u => u.id === userId && u.password === password);
    return user || null;
}

export const getUsers = async (): Promise<User[]> => {
    await simulateDelay();
    return getDB().users;
}

export const updateUser = async (userToUpdate: User): Promise<User> => {
    await simulateDelay();
    const db = getDB();
    const userIndex = db.users.findIndex(u => u.id === userToUpdate.id);
    if (userIndex > -1) {
        db.users[userIndex] = userToUpdate;
        saveDB(db);
        return userToUpdate;
    }
    throw new Error("User not found");
}

export const createUser = async (name: string, role: Role): Promise<User> => {
    await simulateDelay();
    const db = getDB();
    const newUser: User = {
        id: db.nextUserId,
        name,
        role,
        password: '0000',
        avatarUrl: null
    };
    db.users.push(newUser);
    db.nextUserId++;
    saveDB(db);
    return newUser;
}

export const deleteUser = async (userId: number): Promise<boolean> => {
    await simulateDelay();
    const db = getDB();
    const initialLength = db.users.length;
    db.users = db.users.filter(u => u.id !== userId);
    // Also delete their orders
    db.orders = db.orders.filter(o => o.userId !== userId);
    saveDB(db);
    return db.users.length < initialLength;
}


export const resetPassword = async (userId: number): Promise<boolean> => {
    await simulateDelay();
    const db = getDB();
    const user = db.users.find(u => u.id === userId);
    if(user) {
        user.password = '0000';
        saveDB(db);
        return true;
    }
    return false;
}


export const getMenuHistory = async (): Promise<DailyMenu[]> => {
    await simulateDelay();
    return getDB().menuHistory;
}

export const getAllFoodItems = async (): Promise<FoodItem[]> => {
    await simulateDelay();
    return getDB().foodItems;
}

export const createFoodItem = async (name: string, description: string, imageUrl: string | null): Promise<FoodItem> => {
    await simulateDelay();
    const db = getDB();
    const newFood: FoodItem = {
        id: db.nextFoodId,
        name,
        description,
        imageUrl: imageUrl || `https://picsum.photos/seed/${name.replace(/\s/g, '')}/400/300`,
    };
    db.foodItems.push(newFood);
    db.nextFoodId++;
    saveDB(db);
    return newFood;
}

export const updateFoodItem = async (foodToUpdate: FoodItem): Promise<FoodItem> => {
    await simulateDelay();
    const db = getDB();
    const foodIndex = db.foodItems.findIndex(f => f.id === foodToUpdate.id);
    if (foodIndex > -1) {
        db.foodItems[foodIndex] = foodToUpdate;
        saveDB(db);
        return foodToUpdate;
    }
    throw new Error("Food not found");
}


export const addFoodToMenu = async (date: string, foodId: number): Promise<DailyMenu> => {
    await simulateDelay();
    const db = getDB();
    const foodItem = db.foodItems.find(f => f.id === foodId);
    if (!foodItem) throw new Error("Food item not found");

    const menuIndex = db.menuHistory.findIndex(m => m.date === date);
    if (menuIndex > -1) {
        db.menuHistory[menuIndex].items.push(foodItem);
    } else {
        db.menuHistory.push({ date, items: [foodItem] });
    }
    saveDB(db);
    return db.menuHistory.find(m => m.date === date)!;
}

export const removeFoodFromMenu = async (date: string, foodId: number): Promise<DailyMenu> => {
    await simulateDelay();
    const db = getDB();
    const menuIndex = db.menuHistory.findIndex(m => m.date === date);
    if (menuIndex > -1) {
        db.menuHistory[menuIndex].items = db.menuHistory[menuIndex].items.filter(item => item.id !== foodId);
        // also remove placed orders for this food on this day
        db.orders = db.orders.filter(o => !(o.date === date && o.foodId === foodId));
        saveDB(db);
        return db.menuHistory[menuIndex];
    }
    return { date, items: [] };
}


export const getOrders = async (): Promise<Order[]> => {
    await simulateDelay();
    return getDB().orders;
}

export const placeOrder = async (userId: number, date: string, foodId: number | null): Promise<Order[]> => {
    await simulateDelay();
    const db = getDB();
    // Remove previous order for this user on this day
    db.orders = db.orders.filter(o => !(o.userId === userId && o.date === date));
    
    if (foodId !== null) {
        const newOrder: Order = {
            id: db.nextOrderId,
            userId,
            foodId,
            date,
        };
        db.orders.push(newOrder);
        db.nextOrderId++;
    }
    saveDB(db);
    return db.orders;
}


export const updateOrderFeedback = async (orderId: number, rating: number): Promise<Order | null> => {
    await simulateDelay();
    const db = getDB();
    const orderIndex = db.orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        db.orders[orderIndex].feedback = rating;
        saveDB(db);
        return db.orders[orderIndex];
    }
    return null;
}
