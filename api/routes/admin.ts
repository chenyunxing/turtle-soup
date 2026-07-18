import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LoginRequest, LoginResponse } from '../../shared/types.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, '../data/config.json');

function getAdminPassword(): string {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    return config.adminPassword || 'admin123';
  } catch {
    return 'admin123';
  }
}

function saveAdminPassword(password: string): void {
  let config = { adminPassword: password };
  try {
    const existing = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    config = { ...existing, adminPassword: password };
  } catch {
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

router.post('/login', (req, res) => {
  const request: LoginRequest = req.body;
  const ADMIN_PASSWORD = getAdminPassword();
  
  if (request.password === ADMIN_PASSWORD) {
    const token = 'admin_token_' + Date.now();
    const response: LoginResponse = {
      success: true,
      token
    };
    res.json(response);
  } else {
    const response: LoginResponse = {
      success: false,
      token: ''
    };
    res.status(401).json(response);
  }
});

router.post('/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    res.status(400).json({ success: false, message: '请输入当前密码和新密码' });
    return;
  }
  
  if (newPassword.length < 6) {
    res.status(400).json({ success: false, message: '新密码长度至少为6位' });
    return;
  }
  
  const ADMIN_PASSWORD = getAdminPassword();
  
  if (currentPassword !== ADMIN_PASSWORD) {
    res.status(401).json({ success: false, message: '当前密码不正确' });
    return;
  }
  
  saveAdminPassword(newPassword);
  
  res.json({ success: true, message: '密码修改成功，请重新登录' });
});

export default router;
