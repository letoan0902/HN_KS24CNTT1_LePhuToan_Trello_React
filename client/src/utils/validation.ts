export function checkData(value: string, type: string, _value2?: string): string {
  if (type === "email") {
    const regexMail = /^[a-zA-Z](?!.*\.\.)[a-zA-Z0-9._%+-]*[a-zA-Z0-9]@(?:[a-zA-Z0-9-]{1,63}\.)+[a-zA-Z]{2,}$/;
    if (value === "") {
      return "Email không được bỏ trống";
    } else if (value.length < 6 || value.length > 254) {
      return "Email phải từ 6-254 ký tự";
    } else if (!regexMail.test(value)) {
      return "Email không đúng định dạng";
    } else {
      return "valid";
    }
  } else if (type === "password") {
    if (value === "") {
      return "Mật khẩu không được bỏ trống";
    } else if (value.length < 8) {
      return "Mật khẩu phải từ 8 ký tự trở lên";
    } else {
      return "valid";
    }
  } else if (type === "username") {
    if (value === "") {
      return "Username không được để trống";
    } else {
      return "valid";
    }
  } else if (type === "title") {
    if (value === "") {
      return "Tiêu đề không được để trống";
    } else {
      return "valid";
    }
  } else if (type === "checktitleboard") {
    if (value === "") {
      return "⛔ Tiêu đề board không được để trống!";
    } else if (value.length < 3) {
      return "⛔ Tiêu đề board phải có ít nhất 3 ký tự!";
    } else if (value.length > 100) {
      return "⛔ Tiêu đề board không được vượt quá 100 ký tự!";
    } else {
      return "valid";
    }
  } else if (type === "description") {
    if (value === "") {
      return "Mô tả chi tiết không được để trống";
    } else {
      return "valid";
    }
  }
  
  return "valid";
}

import type { User } from '../types/auth';

export function validateUser(users: User[], email: string, password: string): string {
  const user = users.find((element) => element.email === email);
  if (!user) {
    return "Email không tồn tại";
  } else if (user.password !== password) {
    return "Sai mật khẩu";
  } else {
    return "valid";
  }
}

export function validateSignUp(users: User[], email: string, username: string): string {
  const checkEmail = users.find((element) => element.email === email);
  const checkUsername = users.find((element) => element.username === username);
  if (checkEmail) {
    return "Email đã tồn tại";
  } else if (checkUsername) {
    return "Username đã tồn tại";
  } else {
    return "valid";
  }
}
