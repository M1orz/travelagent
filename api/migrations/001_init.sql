-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 行程表
CREATE TABLE IF NOT EXISTS trip_plans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  departure TEXT,
  destination TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget DECIMAL(10,2),
  preferences TEXT,
  pace TEXT,
  status TEXT DEFAULT 'draft',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 每日行程表
CREATE TABLE IF NOT EXISTS itinerary_days (
  id TEXT PRIMARY KEY,
  trip_plan_id TEXT NOT NULL,
  day_index INTEGER NOT NULL,
  title TEXT,
  summary TEXT,
  day_budget DECIMAL(10,2),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trip_plan_id) REFERENCES trip_plans(id) ON DELETE CASCADE
);

-- 行程项表
CREATE TABLE IF NOT EXISTS itinerary_items (
  id TEXT PRIMARY KEY,
  itinerary_day_id TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  place_name TEXT NOT NULL,
  category TEXT,
  notes TEXT,
  estimated_cost DECIMAL(10,2),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (itinerary_day_id) REFERENCES itinerary_days(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_trip_plans_user_id ON trip_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_days_trip_plan_id ON itinerary_days(trip_plan_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_items_day_id ON itinerary_items(itinerary_day_id);

-- 行程计划详细数据表（存储JSON格式的完整行程数据）
CREATE TABLE IF NOT EXISTS trip_plan_details (
  trip_id TEXT PRIMARY KEY,
  days TEXT,
  budget_breakdown TEXT,
  tips TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trip_id) REFERENCES trip_plans(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_trip_plan_details_trip_id ON trip_plan_details(trip_id);